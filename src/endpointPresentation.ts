import type { SpringEndpoint } from './springControllerParser';

export function formatEndpointDescription(endpoint: SpringEndpoint): string {
    const parts = [`${endpoint.controllerClass}.${endpoint.methodName}()`];
    const conditions = endpoint.conditions || [];

    if (conditions.length > 0) {
        parts.push(`[${conditions.join(', ')}]`);
    }

    if (endpoint.methodComment) {
        parts.push(`- ${endpoint.methodComment}`);
    }

    return parts.join(' ');
}
