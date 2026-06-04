# Contributing

Thanks for helping improve Spring Endpoint Navigator. This project is intentionally small and focused: fast navigation from Spring Boot endpoint paths and files to the relevant source code inside VS Code.

## Development Setup

```bash
npm install
npm run compile
npm test
```

To debug the extension, run `npm run watch`, then press F5 in VS Code to launch an Extension Development Host.

## Pull Requests

- Keep PRs focused on one behavior or maintenance improvement.
- Add or update tests when changing endpoint parsing, search ranking, cache invalidation, or release behavior.
- Include verification steps in the PR description.
- Avoid unrelated formatting churn.

## Issues

Bug reports are most useful when they include:

- A minimal controller example.
- The query that produced the wrong result.
- VS Code version, extension version, OS, and Spring annotation style.

Feature requests should describe the workflow they improve and the expected behavior.
