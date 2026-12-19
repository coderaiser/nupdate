import minimist from 'minimist';

export const parseArgs = (argv) => {
    const unknown = [];
    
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
            if (cmd.startsWith('--?'))
                unknown.push(cmd);
        },
    });
    
    return {
        ...args,
        unknown,
    };
};
