import {test} from 'supertape';
import {parseArgs} from './parse-args.js';

test('nupdate: cli: parseArgs: names', (t) => {
    const {_} = parseArgs(['rendy', 'putout']);
    const result = _;
    
    const expected = [
        'rendy',
        'putout',
    ];
    
    t.deepEqual(result, expected);
    t.end();
});

test('nupdate: cli: parseArgs: alias', (t) => {
    const args = parseArgs(['-D', '-a', '-E']);
    const result = [args.dev, args.add, args['save-exact']];
    const expected = [true, true, true];
    
    t.deepEqual(result, expected);
    t.end();
});

test('nupdate: cli: parseArgs: verify by default', (t) => {
    const {verify} = parseArgs([]);
    
    t.ok(verify);
    t.end();
});

test('nupdate: cli: parseArgs: unknown', (t) => {
    const {unknown} = parseArgs(['--?hello', '--world']);
    const result = unknown;
    const expected = ['--?hello'];
    
    t.deepEqual(result, expected);
    t.end();
});
