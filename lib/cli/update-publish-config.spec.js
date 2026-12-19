import {test, stub} from 'supertape';
import {updatePublishConfig} from './update-publish-config.js';

const {stringify} = JSON;

test('nupdate: cli: updatePublishConfig: write', async (t) => {
    const readFile = stub().resolves(stringify({
        name: 'hello',
    }));
    
    const writeFile = stub();
    
    await updatePublishConfig({
        isPublic: true,
    }, {
        readFile,
        writeFile,
        findUp: stub().resolves('/hello/package.json'),
    });
    
    const expected = `${stringify({
        name: 'hello',
        publishConfig: {
            access: 'public',
        },
    })}\n`;
    
    t.calledWith(writeFile, [
        '/hello/package.json',
        expected,
    ]);
    t.end();
});

test('nupdate: cli: updatePublishConfig: restricted', async (t) => {
    const readFile = stub().resolves(stringify({}));
    const writeFile = stub();
    
    await updatePublishConfig({}, {
        readFile,
        writeFile,
        findUp: stub().resolves('/hello/package.json'),
    });
    
    const expected = `${stringify({
        publishConfig: {
            access: 'restricted',
        },
    })}\n`;
    
    t.calledWith(writeFile, [
        '/hello/package.json',
        expected,
    ]);
    t.end();
});

test('nupdate: cli: updatePublishConfig: no commit', async (t) => {
    const exec = stub();
    
    await updatePublishConfig({}, {
        exec,
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
        findUp: stub().resolves('/hello/package.json'),
    });
    
    t.notCalled(exec);
    t.end();
});

test('nupdate: cli: updatePublishConfig: commit', async (t) => {
    const exec = stub().returns('done\n');
    const write = stub();
    
    await updatePublishConfig({
        isCommit: true,
        isPublic: true,
    }, {
        exec,
        write,
        readFile: stub().resolves(stringify({
            name: 'hello',
        })),
        writeFile: stub(),
        findUp: stub().resolves('/hello/package.json'),
    });
    
    const expected = 'git add /hello/package.json&&git commit -m "chore: hello: publishConfig: access: public" || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});

test('nupdate: cli: updatePublishConfig: commit: write output', async (t) => {
    const write = stub();
    
    await updatePublishConfig({
        isCommit: true,
    }, {
        write,
        exec: stub().returns('done\n'),
        readFile: stub().resolves(stringify({
            name: 'hello',
        })),
        writeFile: stub(),
        findUp: stub().resolves('/hello/package.json'),
    });
    
    t.calledWith(write, ['done\n']);
    t.end();
});
