import test from 'supertape';
import {
    nupdatePyproject,
    isPyproject,
} from '../lib/nupdate-pyproject.js';

const build = (overrides = {}) => {
    const {
        dependencies = ['libcst>=1.9', 'rich>=13'],
        dev = ['ruff>=0.6'],
    } = overrides;
    return `[project]
name = "splin"
dependencies = [${dependencies
    .map((a) => `"${a}"`)
    .join(', ')}]

[dependency-groups]
dev = [${dev
    .map((a) => `"${a}"`)
    .join(', ')}]
`;
};

test('nupdate: pyproject: update dependency', (t) => {
    const result = nupdatePyproject('libcst', '1.10', build());
    const expected = build({
        dependencies: ['libcst>=1.10', 'rich>=13'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: update dev dependency', (t) => {
    const result = nupdatePyproject('ruff', '0.7', build());
    const expected = build({
        dev: ['ruff>=0.7'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: update: exact', (t) => {
    const result = nupdatePyproject('libcst', '1.10', build(), {
        exact: true,
    });
    
    const expected = build({
        dependencies: ['libcst==1.10', 'rich>=13'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: absent: no add', (t) => {
    const text = build();
    const result = nupdatePyproject('requests', '2.0', text);
    
    t.equal(result, text);
    t.end();
});

test('nupdate: pyproject: add', (t) => {
    const result = nupdatePyproject('requests', '2.0', build(), {
        add: true,
    });
    
    const expected = build({
        dependencies: ['libcst>=1.9', 'rich>=13', 'requests>=2.0'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: add: dev', (t) => {
    const result = nupdatePyproject('pytest', '8', build(), {
        add: true,
        dev: true,
    });
    
    const expected = build({
        dev: ['ruff>=0.6', 'pytest>=8'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: add: exists: update', (t) => {
    const result = nupdatePyproject('rich', '14', build(), {
        add: true,
    });
    
    const expected = build({
        dependencies: ['libcst>=1.9', 'rich>=14'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: remove', (t) => {
    const result = nupdatePyproject('rich', '', build(), {
        remove: true,
    });
    
    const expected = build({
        dependencies: ['libcst>=1.9'],
    });
    
    t.equal(result, expected);
    t.end();
});

test('nupdate: pyproject: isPyproject', (t) => {
    const result = isPyproject('/hello/pyproject.toml');
    
    t.ok(result);
    t.end();
});

test('nupdate: pyproject: isPyproject: package.json', (t) => {
    const result = isPyproject('/hello/package.json');
    
    t.notOk(result);
    t.end();
});
