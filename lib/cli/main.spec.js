import {test, stub} from 'supertape';
import {tryToCatch} from 'try-to-catch';
import {montag} from 'montag';
import {main} from './main.js';

const stringify = (a) => `${JSON.stringify(a, null, 4)}\n`;

const pyproject = `[project]
name = "splin"
dependencies = ["rich>=13"]
`;

test('nupdate: cli: main: empty pattern', async (t) => {
    const logError = stub();
    
    await main('', {}, {
        logError,
    });
    
    t.calledWith(logError, ['Module pattern could not be empty']);
    t.end();
});

test('nupdate: cli: main: empty name', async (t) => {
    const logError = stub();
    
    await main(':1.0.0', {}, {
        logError,
    });
    
    t.calledWith(logError, ['Module pattern could not be empty']);
    t.end();
});

test('nupdate: cli: main: no manifest', async (t) => {
    const [error] = await tryToCatch(main, 'rendy', {}, {
        findUp: stub().resolves(),
    });
    
    t.equal(error.message, 'package.json or pyproject.toml not found');
    t.end();
});

test('nupdate: cli: main: npm: find up', async (t) => {
    const findUp = stub().resolves('/hello/package.json');
    
    await main('rendy', {}, {
        findUp,
        exec: stub().returns('{"version": "4.2.0"}'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    const args = [
        ['package.json', 'pyproject.toml'],
    ];
    
    t.calledWith(findUp, args);
    t.end();
});

test('nupdate: cli: main: npm: info', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy', {}, {
        exec,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.calledWith(exec, ['npm info rendy --json --no-workspaces']);
    t.end();
});

test('nupdate: cli: main: npm: version', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy:4.2.0', {}, {
        exec,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.calledWith(exec, [`echo '{"version": "4.2.0"}'`]);
    t.end();
});

test('nupdate: cli: main: npm: write', async (t) => {
    const writeFile = stub();
    
    await main('rendy', {}, {
        writeFile,
        exec: stub().returns('{"version": "4.2.0"}'),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({
            dependencies: {
                rendy: '^4.1.0',
            },
        })),
    });
    
    const expected = stringify({
        dependencies: {
            rendy: '^4.2.0',
        },
    });
    
    t.calledWith(writeFile, [
        '/hello/package.json',
        expected,
    ]);
    t.end();
});

test('nupdate: cli: main: npm: install', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    const write = stub();
    
    await main('rendy', {
        install: true,
    }, {
        exec,
        write,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.calledWith(exec, ['npm i rendy --no-save']);
    t.end();
});

test('nupdate: cli: main: npm: no install', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy', {}, {
        exec,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.calledOnce(exec);
    t.end();
});

test('nupdate: cli: main: npm: commit', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy', {
        commit: true,
        verify: true,
    }, {
        exec,
        write: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({
            name: 'putout',
        })),
        writeFile: stub(),
    });
    
    const expected = 'git add /hello/package.json&&git commit -m "feature: putout: rendy v4.2.0" || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});

test('nupdate: cli: main: npm: commit: paren, no verify', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy', {
        commit: true,
    }, {
        exec,
        write: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({
            name: 'putout',
            commitType: 'paren',
        })),
        writeFile: stub(),
    });
    
    const expected = 'git add /hello/package.json&&git commit -m "feature(putout) rendy v4.2.0" --no-verify || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});

test('nupdate: cli: main: npm: commit: remove', async (t) => {
    const exec = stub().returns(stringify({
        version: '4.2.0',
    }));
    
    await main('rendy', {
        commit: true,
        remove: true,
        verify: true,
    }, {
        exec,
        write: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({
            name: 'putout',
            dependencies: {
                rendy: '^4.1.0',
            },
        })),
        writeFile: stub(),
    });
    
    const expected = 'git add /hello/package.json&&git commit -m "feature: putout: rendy: drop" || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});

test('nupdate: cli: main: pyproject: pypi', async (t) => {
    const fetch = stub().resolves({
        ok: true,
        json: stub().resolves({
            info: {
                version: '14',
            },
        }),
    });
    
    const writeFile = stub();
    
    await main('rich', {}, {
        fetch,
        writeFile,
        findUp: stub().resolves('/hello/pyproject.toml'),
        readFile: stub().resolves(pyproject),
    });
    
    const expected = montag`
        [project]
        name = "splin"
        dependencies = ["rich>=14"]
    
    `;
    
    t.calledWith(writeFile, [
        '/hello/pyproject.toml',
        expected,
    ]);
    t.end();
});

test('nupdate: cli: main: pyproject: version', async (t) => {
    const fetch = stub();
    
    await main('rich:15', {}, {
        fetch,
        writeFile: stub(),
        findUp: stub().resolves('/hello/pyproject.toml'),
        readFile: stub().resolves(pyproject),
    });
    
    t.notCalled(fetch);
    t.end();
});

test('nupdate: cli: main: pyproject: remove: no pypi', async (t) => {
    const fetch = stub();
    const writeFile = stub();
    
    await main('rich', {
        remove: true,
    }, {
        fetch,
        writeFile,
        findUp: stub().resolves('/hello/pyproject.toml'),
        readFile: stub().resolves(pyproject),
    });
    
    const expected = montag`
        [project]
        name = "splin"
        dependencies = []
    
    `;
    
    t.calledWith(writeFile, [
        '/hello/pyproject.toml',
        expected,
    ]);
    t.end();
});

test('nupdate: cli: main: pyproject: no npm install', async (t) => {
    const exec = stub();
    
    await main('rich:15', {
        install: true,
    }, {
        exec,
        writeFile: stub(),
        findUp: stub().resolves('/hello/pyproject.toml'),
        readFile: stub().resolves(pyproject),
    });
    
    t.notCalled(exec);
    t.end();
});

test('nupdate: cli: main: pyproject: commit', async (t) => {
    const exec = stub().returns('');
    
    await main('rich:15', {
        commit: true,
        verify: true,
    }, {
        exec,
        write: stub(),
        writeFile: stub(),
        findUp: stub().resolves('/hello/pyproject.toml'),
        readFile: stub().resolves(pyproject),
    });
    
    const expected = 'git add /hello/pyproject.toml&&git commit -m "feature: splin: rich v15" || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});
