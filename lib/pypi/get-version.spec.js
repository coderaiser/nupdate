import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {getPypiVersion} from './get-version.js';

test('nupdate: pypi: getPypiVersion: url', async (t) => {
    const fetch = stub().resolves({
        ok: true,
        json: stub().resolves({
            info: {
                version: '2.32.0',
            },
        }),
    });
    
    await getPypiVersion('requests', {
        fetch,
    });
    
    t.calledWith(fetch, ['https://pypi.org/pypi/requests/json']);
    t.end();
});

test('nupdate: pypi: getPypiVersion: version', async (t) => {
    const fetch = stub().resolves({
        ok: true,
        json: stub().resolves({
            info: {
                version: '2.32.0',
            },
        }),
    });
    
    const result = await getPypiVersion('requests', {
        fetch,
    });
    
    t.equal(result, '2.32.0');
    t.end();
});

test('nupdate: pypi: getPypiVersion: not found', async (t) => {
    const fetch = stub().resolves({
        ok: false,
        status: 404,
    });
    
    let message = '';
    
    const [error] = await tryToCatch(getPypiVersion, 'nope', {
        fetch,
    });
    
    if (error)
        ({message} = error);
    
    t.equal(message, `'nope' not found on pypi.org (404)`);
    t.end();
});
