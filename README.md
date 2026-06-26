# Spring Endpoint Navigator

[![CI](https://github.com/sgaxun/spring-endpoint-navigator/actions/workflows/ci.yml/badge.svg)](https://github.com/sgaxun/spring-endpoint-navigator/actions/workflows/ci.yml)
[![Open VSX Version](https://img.shields.io/open-vsx/v/sgaxun/spring-endpoint-navigator)](https://open-vsx.org/extension/sgaxun/spring-endpoint-navigator)
[![Open VSX Downloads](https://img.shields.io/open-vsx/dt/sgaxun/spring-endpoint-navigator)](https://open-vsx.org/extension/sgaxun/spring-endpoint-navigator)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**English** | [简体中文](./README.zh-CN.md)

A powerful VS Code extension that provides comprehensive search and navigation for Spring Boot endpoints and files.

## Why This Exists

Spring Boot services often grow into many controllers, request mappings, and helper files. Spring Endpoint Navigator keeps the common maintenance loop fast: search by endpoint path, method name, controller name, or file name, then jump directly to the relevant source.

## Features

### 🔍 Composite Search (NEW)
- **Multi-tab Interface**: Three tabs for mixed search, file search, and endpoint search
- **Unified Search Experience**: Search both files and endpoints simultaneously
- **Quick Mode Switching**: Toggle between search modes using top buttons

### 📁 File Search (NEW)
- **Fuzzy Search**: Smart file name matching (e.g., `exampleers` finds `ExampleController.java`)
- **Path-based Search**: Navigate through folder structures (e.g., `demo/Order` finds `OrderController.java`)
- **File Type Icons**: Visual indicators for different file types
- **File Information**: Display file size and relative path

### 🌐 Endpoint Search
- **Quick Search**: Use `Ctrl+Alt+E` (or `Cmd+Alt+E` on Mac) to bring up the search interface
- **Fuzzy Matching**: Enter a URL path and see matching endpoints with intelligent ranking
- **Wildcard Search**: Use `*` wildcards to match multiple endpoints at once (e.g., `/example/*/list`)
- **Smart Caching**: Controllers are scanned once and cached for fast subsequent searches
- **Instant Navigation**: Press Enter to jump directly to the controller method
- **Supports All HTTP Methods**: Works with GET, POST, PUT, DELETE, PATCH, and custom mappings
- **Class and Method Level Mappings**: Understands both `@RequestMapping` on classes and methods
- **JavaDoc Integration**: Display method comments for better context

### ⚡ Performance Optimizations
- **Intelligent Caching**: File index and endpoint caching for instant startup
- **Background Updates**: Automatic cache updates when files change
- **Quiet Incremental Refresh**: Workspace watcher ignores build/temp outputs (e.g., `target/`, `.class`, logs) and batches updates to avoid console spam and CPU spikes
- **Save-to-Refresh**: When the active `*Controller.java` file is saved, its endpoints are re-parsed and merged into the cache instantly
- **Fast Startup**: Uses `onStartupFinished` event for immediate activation

## Usage

### Quick Start
- **Composite Search**: Press `Ctrl+Alt+E` (or `Cmd+Alt+E` on Mac) - Selected text is automatically filled in the search box
- **Command Palette**: Use `Ctrl+Shift+P` and search for Spring Endpoint Navigator commands

### Search Examples

#### File Search
- `exampleers` → Find `ExampleController.java`
- `demo/Order` → Find `OrderController.java`
- `service` → Find all service class files
- `UserCon` → Find `UserController.java`

#### Endpoint Search
- `/api/users` - Exact match for `/api/users` endpoint
- `GET /api/users` - Filter results to GET endpoints before matching the path
- `/api/*/list` - Wildcard search, matches `/api/users/list`, `/api/orders/list`, etc.
- `POST /api/*` - Combine HTTP method filtering with wildcard endpoint search
- `getUser` - Fuzzy search for methods containing `getUser`
- `/example/users/*` - All endpoints under `/example/users/`

#### Composite Search
- Type any query to search both files and endpoints simultaneously
- Use top buttons to switch between search modes
- Endpoints are prioritized in mixed results

### Commands
- `Spring Endpoint Navigator: Composite Search (Files & Endpoints)` - Main search interface
- `Spring Endpoint Navigator: Search Files` - File-only search
- `Spring Endpoint Navigator: Search Spring Endpoint` - Endpoint-only search
- `Spring Endpoint Navigator: Clear Cache and Rescan` - Clear cache and rescan workspace
- `Spring Endpoint Navigator: Refresh Cache` - Manually trigger a rescan when needed

## Wildcard Search

The extension supports powerful wildcard patterns for advanced endpoint discovery:

### Wildcard Patterns
- `*` matches any character sequence (including `/`)
- Multiple wildcards are supported
- Case-insensitive matching

### Examples
- `/example/*/list` - Matches `/example/users/list`, `/example/products/list`, `/example/orders/list`
- `/api/*/detail/*` - Matches `/api/users/detail/{id}`, `/api/products/detail/{id}`
- `*/list` - Matches all endpoints ending with `/list`
- `/example/users/*` - Matches all endpoints under `/example/users/`
- `/example/*/*` - Matches all two-level paths under `/example/`

### Usage Tips
- Start with `/` for exact path matching
- Prefix a query with an HTTP method, such as `GET /api/users` or `POST /api/*`, to narrow endpoint results first
- Use wildcards for flexible pattern matching
- Combine with fuzzy search for broader results

## Supported Annotations

The extension recognizes the following Spring annotations:

- `@RestController` and `@Controller`
- `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@PatchMapping`
- `@RequestMapping` (both class and method level)
- Multi-line mapping annotations, such as `@GetMapping(` with `path` / `params` on following lines
- Controller classes with common modifiers, such as `public final class` or `public abstract class`
- `value` / `path` arrays, such as `@RequestMapping({"/api", "/admin"})`
- Multiple `RequestMethod` values in `@RequestMapping(method = { ... })`
- `params` and `headers` mapping conditions, shown in endpoint descriptions to disambiguate same-path mappings

## Configuration

You can configure the extension through VS Code settings:

- `springEndpointNavigator.cacheTimeout`: Cache timeout in milliseconds (default: 300000 = 5 minutes)
- `springEndpointNavigator.includeFiles`: Glob patterns to include in Spring controller search (default: `["**/*.java"]`)
- `springEndpointNavigator.excludeFiles`: Glob patterns to exclude from search (default: `["**/node_modules/**", "**/target/**", "**/build/**"]`)
- `springEndpointNavigator.fileSearch.excludePatterns`: Glob patterns to exclude from file search, including common build outputs, editor folders, generated `out/` files, and `*.vsix` packages

## Example

Given the following Spring controller:

```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @GetMapping
    public List<User> getAllUsers() { ... }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) { ... }

    @PostMapping
    public User createUser(@RequestBody User user) { ... }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) { ... }
}
```

The extension will index these endpoints:
- `GET /api/v1/users`
- `GET /api/v1/users/{id}`
- `POST /api/v1/users`
- `DELETE /api/v1/users/{id}`

## Installation

### Open VSX

Install from [Open VSX](https://open-vsx.org/extension/sgaxun/spring-endpoint-navigator) in compatible editors such as VSCodium, Cursor, and other Open VSX based distributions.

### VSIX

1. Download the extension package from a GitHub Release or Open VSX
2. Open VS Code or a compatible editor
3. Go to Extensions (Ctrl+Shift+X)
4. Click the "..." menu and select "Install from VSIX..."
5. Choose the downloaded extension file

## Development

To build the extension:

```bash
npm install
npm run compile
npm test
```

To run in development mode:

```bash
npm run watch
```

Then press F5 in VS Code to launch a new Extension Development Host window.

## Roadmap

- Expand parser coverage for more Spring annotation forms
- Improve cache invalidation for multi-module Spring projects
- Add dedicated regression tests for file search ranking
- Track Kotlin Spring controller support

## Maintenance

Issues and pull requests are welcome when they include a focused use case, a minimal controller example, and verification steps. See the [contributing guide](https://github.com/sgaxun/spring-endpoint-navigator/blob/main/CONTRIBUTING.md) and [security policy](https://github.com/sgaxun/spring-endpoint-navigator/blob/main/SECURITY.md) for project maintenance and reporting guidance.

## Requirements

- VS Code 1.74.0 or higher
- A Spring Boot project with Java files

## License

MIT License

## Issues

If you encounter any issues or have feature requests, please file an issue in the repository.
