import * as assert from 'assert';
import { combinePaths, parseSpringControllerEndpoints } from '../mappingParser';

function runTest(name: string, test: () => void): void {
    try {
        test();
        console.log(`ok - ${name}`);
    } catch (error) {
        console.error(`not ok - ${name}`);
        throw error;
    }
}

runTest('parses class and method level Spring mappings', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping("/api/v1/users")
        public class UserController {
            /**
             * List users
             */
            @GetMapping("/list")
            public List<User> listUsers() {
                return List.of();
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].url, '/api/v1/users/list');
    assert.strictEqual(endpoints[0].method, 'GET');
    assert.strictEqual(endpoints[0].controllerClass, 'UserController');
    assert.strictEqual(endpoints[0].methodName, 'listUsers');
    assert.strictEqual(endpoints[0].methodComment, 'List users');
});

runTest('parses value and array path attributes', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @Controller
        @RequestMapping(value = {"/orders", "/legacy-orders"})
        public class OrderController {
            @PostMapping(path = {"/{id}/items"})
            public ResponseEntity<Void> addItem() {
                return ResponseEntity.ok().build();
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].url, '/orders/{id}/items');
    assert.strictEqual(endpoints[0].method, 'POST');
});

runTest('parses RequestMapping method attributes', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping("products")
        public class ProductController {
            @RequestMapping(value = "/{id}", method = RequestMethod.DELETE)
            public void deleteProduct() {
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].url, '/products/{id}');
    assert.strictEqual(endpoints[0].method, 'DELETE');
});

runTest('combines empty and slashless paths consistently', () => {
    assert.strictEqual(combinePaths('', ''), '/');
    assert.strictEqual(combinePaths('api', 'users'), '/api/users');
    assert.strictEqual(combinePaths('/api/', '/users/'), '/api/users');
});
