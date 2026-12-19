#!/usr/bin/env node

import {createRequire} from 'node:module';
import {execSync} from 'node:child_process';
import {readFile, writeFile} from 'node:fs/promises';
import process from 'node:process';
import {findUp} from 'find-up';
import {cli} from '../lib/cli/index.js';

const require = createRequire(import.meta.url);
const {version} = require('../package');

const exitCode = await cli({
    argv: process.argv.slice(2),
    version,
    readFile,
    writeFile,
    findUp,
    fetch,
    exec: (cmd) => execSync(cmd).toString(),
    log: console.log,
    logError: console.error,
    write: process.stdout.write.bind(process.stdout),
});

process.exit(exitCode);
