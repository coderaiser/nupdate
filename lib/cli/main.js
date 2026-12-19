import {getName} from 'pyproject';
import eof from '../eof.js';
import {nupdate} from '../npm/nupdate.js';
import {getVersion} from '../npm/version.js';
import {getPypiVersion} from '../pypi/get-version.js';
import {
    isPyproject,
    nupdatePyproject,
} from '../pypi/nupdate.js';
import {commit, createCommit} from './commit.js';

const getCmd = ({name, version}) => {
    if (!version)
        return `npm info ${name} --json --no-workspaces`;
    
    return `echo '{"version": "${version}"}'`;
};

const getLatest = async ({name, version, path, remove, exec, fetch}) => {
    if (!isPyproject(path))
        return getVersion(JSON.parse(exec(getCmd({
            name,
            version,
        }))));
    
    if (version || remove)
        return version;
    
    return await getPypiVersion(name, {
        fetch,
    });
};

const readMeta = (path, data) => {
    if (isPyproject(path))
        return {
            name: getName(data),
        };
    
    return JSON.parse(data);
};

export const main = async (pattern, options, overrides) => {
    const {
        readFile,
        writeFile,
        findUp,
        exec,
        fetch,
        write,
        logError,
    } = overrides;
    
    const [name, version] = pattern.split(':');
    
    if (!name)
        return logError('Module pattern could not be empty');
    
    const path = await findUp(['package.json', 'pyproject.toml']);
    
    if (!path)
        throw Error('package.json or pyproject.toml not found');
    
    const latest = await getLatest({
        name,
        version,
        path,
        remove: options.remove,
        exec,
        fetch,
    });
    
    const info = await readFile(path, 'utf8');
    const update = isPyproject(path) ? nupdatePyproject : nupdate;
    const data = eof(update(name, latest, info, options));
    
    await writeFile(path, data);
    
    if (options.install && !isPyproject(path))
        write(exec(`npm i ${name} --no-save`));
    
    if (!options.commit)
        return;
    
    const {name: mainName, commitType} = readMeta(path, data);
    
    const message = createCommit({
        type: 'feature',
        scope: mainName,
        text: `${name}${options.remove ? ': drop' : ` v${latest}`}`,
        commitType,
        noVerify: !options.verify,
    });
    
    write(exec(commit({
        path,
        message,
    })));
};
