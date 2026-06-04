export function matchesWildcardPath(pattern: string, url: string): boolean {
    try {
        return wildcardPathToRegExp(pattern).test(url);
    } catch {
        return url.toLowerCase().includes(pattern.toLowerCase().replace(/\*/g, ''));
    }
}

export function wildcardPathToRegExp(pattern: string): RegExp {
    const regexPattern = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*');

    return new RegExp(`^${regexPattern}$`, 'i');
}
