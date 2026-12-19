import {
    addDependency,
    getDependencies,
    removeDependency,
    updateDependency,
} from 'pyproject';

export const isPyproject = (path) => path.endsWith('pyproject.toml');

const isSame = (a, b) => a
    .toLowerCase()
    .replaceAll(/[-_.]+/g, '-') === b
    .toLowerCase()
    .replaceAll(/[-_.]+/g, '-');

export const nupdatePyproject = (name, version, info, options = {}) => {
    const {
        exact,
        add,
        dev,
        remove,
    } = options;
    
    if (remove)
        return removeDependency(info, name);
    
    const exists = getDependencies(info).some((dependency) => isSame(dependency.name, name));
    
    if (exists)
        return updateDependency(info, {
            name,
            version,
            exact,
        });
    
    if (!add)
        return info;
    
    return addDependency(info, {
        name,
        version,
        exact,
        dev,
    });
};
