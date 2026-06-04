import * as assert from 'assert';
import { matchesWildcardPath, wildcardPathToRegExp } from '../endpointMatcher';

function runTest(name: string, test: () => void): void {
    try {
        test();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

runTest('matches wildcard patterns across path segments', () => {
    assert.strictEqual(matchesWildcardPath('/api/*/list', '/api/users/list'), true);
    assert.strictEqual(matchesWildcardPath('/api/*/list', '/api/orders/list'), true);
    assert.strictEqual(matchesWildcardPath('/api/*/list', '/api/users/detail'), false);
});

runTest('matches wildcard patterns case-insensitively', () => {
    assert.strictEqual(matchesWildcardPath('/API/*/LIST', '/api/users/list'), true);
});

runTest('escapes regex special characters in endpoint paths', () => {
    const regex = wildcardPathToRegExp('/api/v1.0/*/{id}');

    assert.strictEqual(regex.test('/api/v1.0/users/{id}'), true);
    assert.strictEqual(regex.test('/api/v120/users/{id}'), false);
});
