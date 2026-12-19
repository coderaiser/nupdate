import options from '../../json/help.json' with {
    type: 'json',
};

export const help = ({log}) => {
    log('Usage: nupdate [pattern] [options]');
    log('Options:');
    
    for (const [key, value] of Object.entries(options)) {
        log(` ${key} ${value}`);
    }
};
