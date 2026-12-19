import publishConfig from '../npm/publish-config.js';
import eof from '../eof.js';
import {commit, createCommit} from './commit.js';

export const updatePublishConfig = async ({isPublic, isCommit}, overrides) => {
    const {
        readFile,
        writeFile,
        findUp,
        exec,
        write,
    } = overrides;
    
    const access = isPublic ? 'public' : 'restricted';
    const path = await findUp('package.json');
    const data = await readFile(path, 'utf8');
    const {name, commitType} = JSON.parse(data);
    
    await writeFile(path, eof(publishConfig(access, data)));
    
    if (!isCommit)
        return;
    
    const message = createCommit({
        type: 'chore',
        scope: name,
        text: `publishConfig: access: ${access}`,
        commitType,
    });
    
    write(exec(commit({
        path,
        message,
    })));
};
