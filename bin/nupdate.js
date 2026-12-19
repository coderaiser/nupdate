#!/usr/bin/env node

import {createRequire} from 'node:module';
import fs from 'node:fs';
import {execSync} from 'node:child_process';
import process from 'node:process';
import wraptile from 'wraptile';
import currify from 'currify';
import minimist from 'minimist';
import {tryToCatch} from 'try-to-catch';
import {tryCatch} from 'try-catch';
import {getName} from 'pyproject';
import eof from '../lib/eof.js';
import {getVersion} from '../lib/version.js';
import {getPypiVersion} from '../lib/pypi.js';
import {isPyproject} from '../lib/nupdate-pyproject.js';

const {parse} = JSON;
const {keys} = Object;

const tryExec = (cmd) => execSync(cmd).toString();

const require = createRequire(import.meta.url);

const update = wraptile(_update);
const ifInstall = wraptile(_ifInstall);
const ifCommit = wraptile(_ifCommit);
const save = currify(_save);

const resolve = Promise.resolve.bind(Promise);
const {stdout} = process;
const write = stdout.write.bind(stdout);

const argv = process.argv.slice(2);

const args = minimist(argv, {
    boolean: [
        'all',
        'version',
        'help',
        'save-exact',
        'install',
        'dev',
        'commit',
        'add',
        'remove',
        'public',
        'restricted',
        'set-any',
        'verify',
    ],
    alias: {
        'v': 'version',
        'h': 'help',
        'E': 'save-exact',
        'i': 'install',
        'D': 'dev',
        'a': 'add',
        'r': 'remove',
        'c': 'commit',
        '*': 'set-any',
    },
    default: {
        verify: true,
    },
    unknown: (cmd) => {
        const msg = `'%s' is not a nupdate option. See 'nupdate --help'.`;
        
        if (cmd.startsWith('--?'))
            exit(msg, cmd);
    },
});

if (!args._.length && !args.all || args.help) {
    help();
} else if (args.version) {
    console.log('v' + require('../package').version);
} else if (args.public || args.restricted) {
    updatePublishConfig({
        isPublic: args.public,
        isCommit: args.commit,
    }).catch(onError);
} else if (args.all) {
    const [error] = tryCatch(execSync, 'npm out --json');
    
    if (error) {
        const json = parse(error.stdout.toString());
        const names = keys(json);
        
        await runSeries(names);
    }
} else {
    await runSeries(args._);
}

async function runSeries(names) {
    for (const name of names) {
        const [error] = await tryToCatch(main, name, {
            exact: args['save-exact'],
            install: args.install,
            dev: args.dev,
            commit: args.commit,
            add: args.add,
            remove: args.remove,
            setAny: args['set-any'],
            verify: !args.verify,
        });
        
        if (error)
            onError(error);
    }
}

function getAccess({isPublic}) {
    if (isPublic)
        return 'public';
    
    return 'restricted';
}

async function updatePublishConfig({isPublic, isCommit}) {
    const publishConfig = await import('../lib/publish-config.js');
    
    const access = getAccess({
        isPublic,
    });
    
    const path = await find();
    const data = fs.readFileSync(path, 'utf8');
    const {name, commitType = 'colon'} = JSON.parse(data);
    const result = publishConfig(access, data);
    
    fs.writeFileSync(path, eof(result));
    
    if (!isCommit)
        return;
    
    const commitColon = `git commit -m "chore: ${name}: publishConfig: access: ${access}"`;
    const commitParen = `git commit -m "chore(${name}) publishConfig: access: ${access}"`;
    const commitByType = commitType === 'colon' ? commitColon : commitParen;
    
    const commit = [
        `git add ${path}`,
        commitByType,
    ].join('&&');
    
    const cmd = `${commit} || true`;
    const str = tryExec(cmd);
    
    write(str);
}

function getCmd({name, version}) {
    if (!version)
        return `npm info ${name} --json --no-workspaces`;
    
    return `echo '{"version": "${version}"}'`;
}

async function main(pattern, options) {
    if (!pattern)
        return console.error(`Module pattern could not be empty`);
    
    const [name, version] = pattern.split(':');
    
    const {fullstore} = await import('fullstore');
    const versionStore = fullstore();
    const pathStore = fullstore();
    
    const path = await find();
    
    pathStore(path);
    
    if (isPyproject(path))
        versionStore(version || options.remove || await getPypiVersion(name));
    else
        versionStore(getVersion(JSON.parse(tryExec(getCmd({
            name,
            version,
        })))));
    
    return resolve(path)
        .then(update(
            name,
            options,
            pathStore,
            versionStore,
        ))
        .then(eof)
        .then(save(pathStore))
        .then(ifInstall(options.install && !isPyproject(path), name))
        .then(ifCommit({
            options,
            name,
            pathStore,
            versionStore,
        }));
}

function _ifInstall(is, name) {
    if (!is)
        return;
    
    return resolve(tryExec(`npm i ${name} --no-save`)).then(write);
}

function _ifCommit({options, name, pathStore, versionStore}) {
    if (!options.commit)
        return;
    
    const data = fs.readFileSync(pathStore(), 'utf8');
    const {name: mainName, commitType = 'colon'} = readMeta(pathStore(), data);
    
    const message = options.remove ? ': drop' : ` v${versionStore()}`;
    
    const commitColon = `git commit -m "feature: ${mainName}: ${name}${message}"`;
    const commitParen = `git commit -m "feature(${mainName}) ${name}${message}"`;
    const commitByType = commitType === 'colon' ? commitColon : commitParen;
    const maybeNoVerify = !options.verify ? ' --no-verify' : '';
    
    const commit = [
        `git add ${pathStore()}`,
        `${commitByType}${maybeNoVerify}`,
    ].join('&&');
    
    const cmd = `${commit} || true`;
    
    return write(tryExec(cmd));
}

async function find() {
    const {findUp} = await import('find-up');
    
    return await findUp(['package.json', 'pyproject.toml']);
}

async function _update(name, options, path, version) {
    if (!name)
        return;
    
    const info = fs.readFileSync(path(), 'utf8');
    
    if (isPyproject(path())) {
        const {nupdatePyproject} = await import('../lib/nupdate-pyproject.js');
        
        return nupdatePyproject(name, version(), info, options);
    }
    
    const {nupdate} = await import('../lib/nupdate.js');
    
    return nupdate(name, version(), info, options);
}

function readMeta(path, data) {
    if (isPyproject(path))
        return {
            name: getName(data),
        };
    
    return JSON.parse(data);
}

function onError(error) {
    if (error)
        return console.error(error.message);
}

function _save(pathStore, data) {
    fs.writeFileSync(pathStore(), data);
}

function exit(...args) {
    console.error(...args);
    process.exit(1);
}

async function help() {
    const bin = require('../json/help.json');
    const {default: forEachKey} = await import('for-each-key');
    const usage = 'Usage: nupdate [pattern] [options]';
    
    const log = currify((a, b, c) => console.log(a, b, c));
    
    console.log(usage);
    console.log('Options:');
    
    forEachKey(log(' %s %s'), bin);
}
