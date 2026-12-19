# Nupdate [![License][LicenseIMGURL]][LicenseURL] [![NPM version][NPMIMGURL]][NPMURL] [![Build Status][BuildStatusIMGURL]][BuildStatusURL]

[NPMIMGURL]: https://img.shields.io/npm/v/nupdate.svg?style=flat
[BuildStatusIMGURL]: https://github.com/coderaiser/nupdate/actions/workflows/nodejs.yml/badge.svg
[LicenseIMGURL]: https://img.shields.io/badge/license-MIT-317BF9.svg?style=flat
[NPMURL]: https://npmjs.org/package/nupdate "npm"
[BuildStatusURL]: https://github.com/coderaiser/nupdate/actions/workflows/nodejs.yml "Build Status"
[LicenseURL]: https://tldrlegal.com/license/mit-license "MIT License"

Update node modules dependecy to last version in `package.json` or `pyproject.toml`. For bower you could use [bupdate](https://github.com/coderaiser/bupdate "bupdate").
Respects `commitType = colon | paren` from `package.json`.

## pyproject.toml

When the nearest manifest is `pyproject.toml` (`package.json` wins when both are in the same directory), `nupdate` works with it:

- latest version is taken from [pypi.org](https://pypi.org), or from `name:version`;
- `project.dependencies` and `dependency-groups` are updated, `--dev` adds to `dependency-groups.dev`;
- operator is kept (`>=`, `~=`), `--save-exact` writes `==`;
- `--add`, `--remove`, `--commit` work, `--install`, `--set-any` and `--public` are for npm only.

```sh
nupdate requests
nupdate pytest -a -D
```

## Install

```
npm i nupdate -g
```

## How to use?

Update `spawnify` to latest version:

```sh
nupdate spawnify
```

Update to known version:

```sh
nupdate eslint:9.0.0-alpha.0
```

### Options

```
Usage: nupdate [pattern] [options]
Options:
 -h, --help          display this help and exit
 -v, --version       output version information and exit
 -D, --dev           update development dependencies
 -E, --save-exact    save exact version of dependency
 -i, --install       install dependency after updating
 -c, --commit        create commit with updated dependency
 -a, --add           add absent dependency
 -r, --remove        remove dependency
 -*, --set-any       set * as dependency version
 --public            set publichConfig access='public'
 --restricted        set publichConfig access='restricted'
 --no-verify         pass '--no-verify' to git
 --all               run for all outdated dependencies
```

### Use as module

#### nupdate(name, version, info [, options])

- `name` - name of module
- `version` - version of a module
- `info` - stringified content of `package.json`
- `options`:
  - `dev` - update devDependencies
  - `exact` - update to exact version
  - `add` - add absent dependency
  - `remove` - remove dependency
  - `set-any` - set `*` as dependency version

```js
import fs from 'node:fs';
import nupdate from 'nupdate';

const info = fs.readFileSync('package.json', 'utf8');
nupdate('eslint', '9.0.0:aplha.0', info);

// returns
({
    devDendencies: {
        eslint: '9.0.0',
    },
});
```

## License

MIT
