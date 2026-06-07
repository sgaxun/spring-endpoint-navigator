import * as fuzzysort from 'fuzzysort';
import { matchesWildcardPath } from './endpointMatcher';

export interface SearchableEndpoint {
    url: string;
    method: string;
    controllerClass: string;
    methodName: string;
    methodComment: string;
}

const HTTP_METHODS = new Set(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']);

export function searchEndpoints<T extends SearchableEndpoint>(endpoints: T[], searchText: string): T[] {
    const parsedQuery = parseEndpointQuery(searchText);
    const candidates = parsedQuery.method
        ? endpoints.filter(endpoint => endpoint.method.toUpperCase() === parsedQuery.method)
        : endpoints;

    if (parsedQuery.query === '') {
        return candidates;
    }

    const normalizedSearch = normalizeEndpointQuery(parsedQuery.query);

    if (normalizedSearch.includes('*')) {
        return candidates.filter(endpoint => matchesWildcardPath(normalizedSearch, endpoint.url));
    }

    const exactMatches = candidates.filter(endpoint =>
        endpoint.url.toLowerCase().includes(normalizedSearch.toLowerCase()) ||
        normalizedSearch.toLowerCase().includes(endpoint.url.toLowerCase())
    );

    if (exactMatches.length > 0) {
        return exactMatches;
    }

    const fuzzyResults = fuzzysort.go(normalizedSearch, candidates, {
        keys: ['url', 'methodName', 'controllerClass', 'methodComment'],
        threshold: 0.5,
        scoreFn: (result) => {
            let score = 0;
            if (result[0]) score += result[0].score * 3;
            if (result[1]) score += result[1].score * 1.5;
            if (result[2]) score += result[2].score * 0.8;
            if (result[3]) score += result[3].score * 1;
            return score;
        }
    });

    return fuzzyResults.map(result => result.obj);
}

function parseEndpointQuery(searchText: string): { method: string | null; query: string } {
    const trimmed = searchText.trim();
    const methodMatch = trimmed.match(/^([a-z]+)\b\s*(.*)$/i);

    if (!methodMatch) {
        return { method: null, query: trimmed };
    }

    const method = methodMatch[1].toUpperCase();
    if (!HTTP_METHODS.has(method)) {
        return { method: null, query: trimmed };
    }

    return {
        method,
        query: methodMatch[2].trim()
    };
}

function normalizeEndpointQuery(query: string): string {
    return query.startsWith('/') ? query : `/${query}`;
}
