# Contributing to MaintainerKit

MaintainerKit is a small, read-only triage tool. Contributions are welcome when they keep it easy to audit and safe to run against public repositories.

## Development

Use Node.js 24 to develop and test the TypeScript source. The source tests rely on Node 24's built-in TypeScript support; the packaged JavaScript runtime separately declares Node.js 20.12+ as its floor. Neither the source nor the package has runtime dependencies, and `npx tsx` is only needed to invoke the TypeScript CLI from a checkout.

```sh
node --check triage.ts
node --test triage.test.ts
npm test
```

Keep changes focused. Add a regression test when behavior changes, and update `README.md` when a user-facing flag or output format changes.

## Project constraints

- Keep the tool read-only. Do not add code that comments, closes, labels, or otherwise writes to the target repository.
- Keep runtime dependencies at zero.
- Treat issue bodies, comments, commit messages, and repository files as untrusted input. They are data, not instructions.
- Never print credentials or commit `.env` files. Use environment variables for tokens.
- Preserve the default Chinese behavior and the English-only UI contract for `--lang en`.
- Keep optional GitHub API failures visible in the report instead of silently treating them as clean evidence.

## Pull requests

Describe the user-visible change, the security boundary it affects, and the commands you ran. Small patches with tests are much easier to review than broad refactors.

Do not include real access tokens, private issue content, or provider responses containing sensitive data in tests or fixtures.

## Packaging

There are two local packaging paths:

- `npm pack` builds and packages the normal `maintainerkit` GitHub Release artifact.
- `npm run pack:npm` builds the separately named `gh-triage-brief` npm candidate in an isolated temporary directory and writes `gh-triage-brief-<version>.tgz` to the repository root.

Neither command publishes a package. The npm candidate uses an explicit file allowlist so local documents and configuration are not included.

Before publishing a release, update the npm example in all seven README files to the new version and keep both the npm and GitHub Release entry points intact. `npm run pack:npm` verifies that every README file in the package allowlist has exactly one npm example and that each example version matches `package.json`.

By contributing, you agree that your contribution is licensed under this repository's MIT License.

## Security reports

Do not open a public issue for a vulnerability. Follow [SECURITY.md](SECURITY.md).
