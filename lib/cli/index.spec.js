import {Buffer} from 'node:buffer';
import {test, stub} from 'supertape';
import {cli} from './index.js';

const stringify = (a) => `${JSON.stringify(a, null, 4)}\n`;

test('nupdate: cli: help: no args', async (t) => {
    const log = stub();
    
    await cli({
        argv: [],
        log,
    });
    
    t.deepEqual(log.args[0], ['Usage: nupdate [pattern] [options]']);
    t.end();
});

test('nupdate: cli: help: --help', async (t) => {
    const log = stub();
    
    await cli({
        argv: ['rendy', '--help'],
        log,
    });
    
    t.deepEqual(log.args[0], ['Usage: nupdate [pattern] [options]']);
    t.end();
});

test('nupdate: cli: exit code', async (t) => {
    const result = await cli({
        argv: [],
        log: stub(),
    });
    
    t.equal(result, 0);
    t.end();
});

test('nupdate: cli: version', async (t) => {
    const log = stub();
    
    await cli({
        argv: ['--version'],
        version: '14.1.0',
        log,
    });
    
    t.calledWith(log, ['v14.1.0']);
    t.end();
});

test('nupdate: cli: unknown option: message', async (t) => {
    const logError = stub();
    
    await cli({
        argv: ['--?hello'],
        logError,
    });
    
    t.calledWith(logError, [`'--?hello' is not a nupdate option. See 'nupdate --help'.`]);
    t.end();
});

test('nupdate: cli: unknown option: exit code', async (t) => {
    const result = await cli({
        argv: ['--?hello'],
        logError: stub(),
    });
    
    t.equal(result, 1);
    t.end();
});

test('nupdate: cli: names', async (t) => {
    const writeFile = stub();
    
    await cli({
        argv: ['rendy:4.2.0'],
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

test('nupdate: cli: names: error', async (t) => {
    const logError = stub();
    
    await cli({
        argv: ['rendy'],
        logError,
        findUp: stub().resolves(''),
    });
    
    t.calledWith(logError, ['package.json or pyproject.toml not found']);
    t.end();
});

test('nupdate: cli: names: all of them', async (t) => {
    const exec = stub().returns(stringify({
        version: '1.0.0',
    }));
    
    await cli({
        argv: ['a:1.0.0', 'b:1.0.0'],
        exec,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.calledTwice(exec);
    t.end();
});

test('nupdate: cli: --all: no outdated', async (t) => {
    const exec = stub().returns('');
    
    await cli({
        argv: ['--all'],
        exec,
    });
    
    t.calledOnce(exec);
    t.end();
});

test('nupdate: cli: --all: outdated', async (t) => {
    const error = Error('outdated');
    
    error.stdout = Buffer.from(JSON.stringify({
        rendy: {},
        putout: {},
    }));
    
    const exec = stub().throws(error);
    const writeFile = stub();
    
    const execAll = (cmd) => {
        if (cmd === 'npm out --json')
            return exec(cmd);
        
        return '{"version": "1.0.0"}';
    };
    
    await cli({
        argv: ['--all'],
        exec: execAll,
        writeFile,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
    });
    
    t.calledTwice(writeFile);
    t.end();
});

test('nupdate: cli: --public', async (t) => {
    const writeFile = stub();
    
    await cli({
        argv: ['--public'],
        writeFile,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
    });
    
    const expected = `${JSON.stringify({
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

test('nupdate: cli: --restricted: commit', async (t) => {
    const exec = stub().returns('');
    
    await cli({
        argv: ['--restricted', '--commit'],
        exec,
        write: stub(),
        writeFile: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({
            name: 'hello',
        })),
    });
    
    const expected = 'git add /hello/package.json&&git commit -m "chore: hello: publishConfig: access: restricted" || true';
    
    t.calledWith(exec, [expected]);
    t.end();
});

test('nupdate: cli: --public: error', async (t) => {
    const logError = stub();
    
    await cli({
        argv: ['--public'],
        logError,
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().rejects(Error('no such file')),
    });
    
    t.calledWith(logError, ['no such file']);
    t.end();
});

test('nupdate: cli: names: error: exit code', async (t) => {
    const result = await cli({
        argv: ['rendy'],
        logError: stub(),
        findUp: stub().resolves(''),
    });
    
    t.equal(result, 1);
    t.end();
});

test('nupdate: cli: names: one failed: exit code', async (t) => {
    const exec = (cmd) => {
        if (cmd.includes('npm info a '))
            throw Error('not found');
        
        return '{"version": "1.0.0"}';
    };
    
    const result = await cli({
        argv: ['a', 'b'],
        exec,
        logError: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
        writeFile: stub(),
    });
    
    t.equal(result, 1);
    t.end();
});

test('nupdate: cli: names: one failed: next is updated', async (t) => {
    const writeFile = stub();
    const exec = (cmd) => {
        if (cmd.includes('npm info a '))
            throw Error('not found');
        
        return '{"version": "1.0.0"}';
    };
    
    await cli({
        argv: ['a', 'b'],
        exec,
        writeFile,
        logError: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().resolves(stringify({})),
    });
    
    t.calledOnce(writeFile);
    t.end();
});

test('nupdate: cli: --public: error: exit code', async (t) => {
    const result = await cli({
        argv: ['--public'],
        logError: stub(),
        findUp: stub().resolves('/hello/package.json'),
        readFile: stub().rejects(Error('no such file')),
    });
    
    t.equal(result, 1);
    t.end();
});

test('nupdate: cli: --all: error: exit code', async (t) => {
    const error = Error('outdated');
    
    error.stdout = Buffer.from(JSON.stringify({
        rendy: {},
    }));
    
    const exec = (cmd) => {
        if (cmd === 'npm out --json')
            throw error;
        
        return '{"version": "1.0.0"}';
    };
    
    const result = await cli({
        argv: ['--all'],
        exec,
        logError: stub(),
        findUp: stub().resolves(''),
    });
    
    t.equal(result, 1);
    t.end();
});
