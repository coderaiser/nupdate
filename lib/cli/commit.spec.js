import {test} from 'supertape';
import {commit, createCommit} from './commit.js';

test('nupdate: cli: createCommit: colon', (t) => {
    const result = createCommit({
        type: 'feature',
        scope: 'putout',
        text: 'rendy v4.0.0',
    });
    
    t.equal(result, 'git commit -m "feature: putout: rendy v4.0.0"');
    t.end();
});

test('nupdate: cli: createCommit: paren', (t) => {
    const result = createCommit({
        type: 'feature',
        scope: 'putout',
        text: 'rendy v4.0.0',
        commitType: 'paren',
    });
    
    t.equal(result, 'git commit -m "feature(putout) rendy v4.0.0"');
    t.end();
});

test('nupdate: cli: createCommit: no verify', (t) => {
    const result = createCommit({
        type: 'feature',
        scope: 'putout',
        text: 'rendy v4.0.0',
        noVerify: true,
    });
    
    t.equal(result, 'git commit -m "feature: putout: rendy v4.0.0" --no-verify');
    t.end();
});

test('nupdate: cli: commit', (t) => {
    const result = commit({
        path: '/hello/package.json',
        message: 'git commit -m "hello"',
    });
    
    t.equal(result, 'git add /hello/package.json&&git commit -m "hello" || true');
    t.end();
});
