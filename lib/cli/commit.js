export const createCommit = ({type, scope, text, commitType = 'colon', noVerify}) => {
    const message = commitType === 'colon' ? `${type}: ${scope}: ${text}` : `${type}(${scope}) ${text}`;
    const flag = noVerify ? ' --no-verify' : '';
    
    return `git commit -m "${message}"${flag}`;
};

export const commit = ({path, message}) => `git add ${path}&&${message} || true`;
