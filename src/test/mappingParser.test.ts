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

    assert.strictEqual(endpoints.length, 2);
    assert.strictEqual(endpoints[0].url, '/orders/{id}/items');
    assert.strictEqual(endpoints[0].method, 'POST');
    assert.strictEqual(endpoints[1].url, '/legacy-orders/{id}/items');
    assert.strictEqual(endpoints[1].method, 'POST');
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

runTest('expands multiple RequestMapping methods', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping("/sync")
        public class SyncController {
            @RequestMapping(value = "/jobs", method = {RequestMethod.GET, RequestMethod.POST})
            public String syncJobs() {
                return "ok";
            }
        }
    `);

    assert.strictEqual(endpoints.length, 2);
    assert.deepStrictEqual(endpoints.map(endpoint => endpoint.method), ['GET', 'POST']);
    assert.deepStrictEqual(endpoints.map(endpoint => endpoint.url), ['/sync/jobs', '/sync/jobs']);
});

runTest('parses params and headers mapping conditions', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping("/reports")
        public class ReportController {
            @GetMapping(value = "/daily", params = {"active=true", "region"}, headers = "X-Mode=debug")
            public String dailyReport() {
                return "ok";
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].url, '/reports/daily');
    assert.deepStrictEqual(endpoints[0].conditions, [
        'params: active=true',
        'params: region',
        'headers: X-Mode=debug'
    ]);
});

runTest('parses multi-line mapping annotations', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping(
            path = {"/reports", "/legacy-reports"}
        )
        public class ReportController {
            @GetMapping(
                value = "/daily",
                params = {"active=true"}
            )
            public String dailyReport() {
                return "ok";
            }
        }
    `);

    assert.strictEqual(endpoints.length, 2);
    assert.deepStrictEqual(endpoints.map(endpoint => endpoint.url), [
        '/reports/daily',
        '/legacy-reports/daily'
    ]);
    assert.deepStrictEqual(endpoints.map(endpoint => endpoint.conditions), [
        ['params: active=true'],
        ['params: active=true']
    ]);
});

runTest('accepts final controller classes', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RestController
        @RequestMapping("/system")
        public final class SystemController {
            @GetMapping("/health")
            public String health() {
                return "ok";
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].controllerClass, 'SystemController');
    assert.strictEqual(endpoints[0].url, '/system/health');
});

runTest('accepts class mappings before controller annotations', () => {
    const endpoints = parseSpringControllerEndpoints(`
        @RequestMapping("/admin")
        @RestController
        public class AdminController {
            @GetMapping("/health")
            public String health() {
                return "ok";
            }
        }
    `);

    assert.strictEqual(endpoints.length, 1);
    assert.strictEqual(endpoints[0].url, '/admin/health');
    assert.strictEqual(endpoints[0].method, 'GET');
});

runTest('combines empty and slashless paths consistently', () => {
    assert.strictEqual(combinePaths('', ''), '/');
    assert.strictEqual(combinePaths('api', 'users'), '/api/users');
    assert.strictEqual(combinePaths('/api/', '/users/'), '/api/users');
});
