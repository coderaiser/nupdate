import {test, stub} from 'supertape';
import {help} from './help.js';

test('nupdate: cli: help: usage', (t) => {
    const log = stub();
    
    help({
        log,
    });
    
    t.deepEqual(log.args[0], ['Usage: nupdate [pattern] [options]']);
    t.end();
});

test('nupdate: cli: help: options', (t) => {
    const log = stub();
    
    help({
        log,
    });
    
    t.deepEqual(log.args[2], [' -h, --help          display this help and exit']);
    t.end();
});
