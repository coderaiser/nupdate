import {tryCatch} from 'try-catch';
import {tryToCatch} from 'try-to-catch';
import {parseArgs} from './parse-args.js';
import {help} from './help.js';
import {main} from './main.js';
import {updatePublishConfig} from './update-publish-config.js';

const {keys} = Object;

export const cli = async ({argv, version, ...overrides}) => {
    const {
        log,
        logError,
        exec,
    } = overrides;
    
    const args = parseArgs(argv);
    
    const [unknown] = args.unknown;
    
    if (unknown) {
        logError(`'${unknown}' is not a nupdate option. See 'nupdate --help'.`);
        return 1;
    }
    
    if (args.help) {
        help({
            log,
        });
        return 0;
    }
    
    if (args.version) {
        log(`v${version}`);
        return 0;
    }
    
    if (args.public || args.restricted) {
        const [error] = await tryToCatch(updatePublishConfig, {
            isPublic: args.public,
            isCommit: args.commit,
        }, overrides);
        
        if (!error)
            return 0;
        
        logError(error.message);
        
        return 1;
    }
    
    if (!args._.length && !args.all) {
        help({
            log,
        });
        return 0;
    }
    
    const runSeries = async (names) => {
        let code = 0;
        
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
            }, overrides);
            
            if (!error)
                continue;
            
            logError(error.message);
            code = 1;
        }
        
        return code;
    };
    
    if (!args.all)
        return await runSeries(args._);
    
    const [error] = tryCatch(exec, 'npm out --json');
    
    if (!error)
        return 0;
    
    return await runSeries(keys(JSON.parse(error.stdout.toString())));
};
