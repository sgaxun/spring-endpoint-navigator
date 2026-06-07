import * as assert from 'assert';
import { searchEndpoints, SearchableEndpoint } from '../endpointSearch';

interface TestEndpoint extends SearchableEndpoint {
    id: string;
}

function runTest(name: string, test: () => void): void {
    try {
        test();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

const endpoints: TestEndpoint[] = [
    {
        id: 'list-users',
        method: 'GET',
        url: '/api/users',
        controllerClass: 'UserController',
        methodName: 'listUsers',
        methodComment: 'List users'
    },
    {
        id: 'create-user',
        method: 'POST',
        url: '/api/users',
        controllerClass: 'UserController',
        methodName: 'createUser',
        methodComment: 'Create user'
    },
    {
        id: 'list-orders',
        method: 'GET',
        url: '/api/orders/list',
        controllerClass: 'OrderController',
        methodName: 'listOrders',
        methodComment: 'List orders'
    }
];

runTest('filters endpoint search by HTTP method prefix', () => {
    const results = searchEndpoints(endpoints, 'POST /api/users');

    assert.deepStrictEqual(results.map(endpoint => endpoint.id), ['create-user']);
});

runTest('supports method-qualified wildcard endpoint search', () => {
    const results = searchEndpoints(endpoints, 'GET /api/*/list');

    assert.deepStrictEqual(results.map(endpoint => endpoint.id), ['list-orders']);
});

runTest('returns all endpoints for a method-only query', () => {
    const results = searchEndpoints(endpoints, 'get');

    assert.deepStrictEqual(results.map(endpoint => endpoint.id), ['list-users', 'list-orders']);
});
