export const getPypiVersion = async (name, {fetch = globalThis.fetch} = {}) => {
    const response = await fetch(`https://pypi.org/pypi/${name}/json`);
    
    if (!response.ok)
        throw Error(`'${name}' not found on pypi.org (${response.status})`);
    
    const {info} = await response.json();
    
    return info.version;
};
