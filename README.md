# MaintainerKit

Turn one GitHub issue or pull request into a **read-only triage brief** in Chinese or English. Run it on a public repository without installing anything there. It does not post comments, change labels, approve or merge pull requests, or run the reported code.

## First run

MaintainerKit 0.2.5 is distributed from its GitHub Release. This cross-platform command downloads the public tarball and runs the CLI without a permanent install:

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.5/maintainerkit-0.2.5.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

It works in PowerShell and POSIX shells with Node.js 20.12+ and npm. The first run downloads from public GitHub and npm caches; no repository checkout, global install, model key, or GitHub token is required for this public evidence-only command. v0.2.5 keeps the existing collection caps: each run is a bounded sample, not a complete repository scan. Its output describes sampled upstream data and MaintainerKit's collection limits; it is not evidence of independent verification, independent adoption, or official approval by the upstream project.

The v0.2.5 evidence collector narrows tree-verified explicit-file behavior. When an Issue cites one or more repository source paths that exist in the permitted tree, code candidates are limited to those cited files, and generic code-search augmentation is skipped. Verified stylesheets and Markdown remain file-only evidence but do not suppress the path-keyword fallback or authenticated code search. Without a verified explicit source path, that existing fallback remains. The collector can retain an explicit file as commit-pinned file evidence even when it cannot verify a line match. This is a bounded sample, not a full repository scan; retaining a cited file does not establish that its contents are relevant.

If the live command is blocked, open the [credential-free PR #295 evidence excerpt](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt) to inspect one observed result without GitHub or model credentials. To report a reproducible problem or suggest a documentation improvement, use the repo-owned [release feedback template](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md).

## Authentication and limits

`GITHUB_TOKEN` is optional for public `--evidence-only` runs, but recommended. Anonymous GitHub API access is limited to 60 requests per hour, and the allowance is usually shared with everyone behind the same IP address. That limit can prevent a live run even when the package downloaded successfully. Use a read-only token for authenticated limits.

GitHub's authenticated code-search endpoint cannot be used anonymously. A run without a token therefore has no code-search coverage, and any resulting collection limit belongs in the evidence packet.

A full AI report still requires both `GITHUB_TOKEN` and `OPENAI_API_KEY`. `--evidence-only` never calls the model.

## Run from source

Use Node.js 24 for the TypeScript source and its built-in TypeScript tests. Run the commands from the repository root. Set these environment variables, or create a local `.env`:

```dotenv
# Optional for public evidence-only; recommended for authenticated limits.
GITHUB_TOKEN=your_read_only_github_token
# Required only for a full AI report.
OPENAI_API_KEY=your_model_api_key
# Optional for a compatible provider:
# OPENAI_BASE_URL=https://your-provider.example/v1
# OPENAI_MODEL=your_structured_output_model
```

```sh
npx tsx triage.ts 'octocat/Hello-World#7'
```

The positional target is required. It can be `owner/repo#123` or a full GitHub Issue/PR URL such as `https://github.com/octocat/Hello-World/issues/7` or `https://github.com/octocat/Hello-World/pull/8`. Pull request URLs may include `/files`, `/commits`, or `/checks`; trailing slashes, query parameters, and fragments are accepted. MaintainerKit detects issues and pull requests automatically from GitHub. Chinese is the default for backward compatibility. Use `--lang en` for English headings, fallbacks, and model instructions.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### Model and output configuration

The full report uses an OpenAI-compatible `/chat/completions` endpoint. `OPENAI_BASE_URL` defaults to `https://api.openai.com/v1`, `OPENAI_MODEL` defaults to `gpt-4o-mini`, and `OPENAI_API_KEY` is sent as a bearer credential. Set the two optional variables to use a compatible provider and a model that supports the requested strict JSON Schema.

The model must return the report as JSON matching MaintainerKit's schema. Invalid response fields or evidence IDs trigger at most one format retry.

`--format md|json` controls only the CLI output format and defaults to `md`. Markdown is the human-readable triage brief. JSON includes the same report plus the evidence bundle and observed merge evidence IDs, with a stable `formatVersion` for scripts. `--out <file>` writes the selected format to a file instead of standard output.

Pull request triage also records draft/merged state, base and head branches and SHA, line and file counts, changed files with patch excerpts, pull request commits, referenced same-repository issues, and CI check-runs plus commit statuses on the head commit. Changed files use the pinned blob URL returned by GitHub. Removed files therefore point to their earlier version; if GitHub does not return a verified pinned blob URL, the link falls back to the pull request Files page. File links are not always rewritten to the head SHA.

## Help and version

`--help` and `--version` do not read `.env`, require credentials, or contact GitHub. Both exit with status 0.

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## Optional persistent install

The first-run command does not install MaintainerKit permanently. Install the public v0.2.5 tarball only if you want an ongoing `maintainerkit` command:

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.5/maintainerkit-0.2.5.tgz
maintainerkit --help
maintainerkit --version
```

This installs the packaged JavaScript bin from the release asset and does not rely on an npm registry publication. The packaged runtime supports Node.js 20.12+.

## Inspect evidence without a model

`--evidence-only` collects the GitHub evidence but never calls the OpenAI-compatible endpoint. It produces a portable packet containing the issue or pull request metadata, discussion comments, links and excerpts for every collected evidence item, and any collection limits.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

The Markdown packet is designed to paste into Codex or ChatGPT for a second opinion. The JSON packet is designed for inspection or tooling. Evidence IDs match the zero-based indexes used in full triage reports. `--format` and `--evidence-only` can appear in any order.

Reports go to standard output by default. `--out <file>` writes the selected Markdown or JSON format to disk instead, including a trailing newline. The first run of npx may ask to install tsx. The default model is gpt-4o-mini. You pay your model provider for requests. No hosted service is required.

With `--lang en`, all labels, evidence annotations, errors, and collection-limit notes generated by MaintainerKit are English. User-supplied issue or pull request text, comments, labels, commit messages, and code remain in their original language.

## Run the tests

The source tests use Node.js 24 for built-in TypeScript support. The packaged runtime supports Node.js 20.12+, but that older floor is not the supported source-test environment. Neither the source nor the package has runtime dependencies.

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI runs those last two commands on every push and pull request. See the [public validation cases](docs/validation/public-cases.md) for author-run issue and pull request checks.

## What the report means

- **Category and context completeness:** for issues, a model assessment of environment, steps, expected behavior and observed behavior; for pull requests, motivation, change summary, validation evidence, and risks. It is not a probability that the report is correct.
- **Potential duplicates:** selected from up to 50 other recent issues. This is not a search of the entire issue history.
- **Pull requests:** the same report schema is used for change-context completeness, referenced issues, changed files, commits, and CI on the head SHA. A green check does not prove the change is correct.
- **Evidence:** for issues, keyword-matched file lines with commit-pinned links, candidate commits from recent history, the issue timeline, or merged PRs referenced there, and checks/statuses on linked commits or cross-referenced PR heads. Explicitly cited stylesheet or Markdown files in the permitted tree can be retained as commit-pinned file evidence when no line match is selected; that retention is not generic code search and does not establish relevance by itself. If no specific symbol match is verified, no line is invented. Optional PR sources may be missing while partial evidence remains; collection limits disclose API failures.
- **Next step:** a suggested action and an editable reply. Nothing is sent to the reporter.

**Privacy and limits:** in normal triage mode, selected issue or pull request text and excerpts from up to eight timeline comments, candidate titles and excerpts, commit messages, check names and code snippets go to the configured model endpoint. Only use repositories you may share with that provider. `--evidence-only` skips that model request but still reads GitHub and may write the returned data to stdout or `--out`; public runs may work anonymously within GitHub's shared rate limit, while authenticated runs can use code search. The model may select irrelevant evidence; inspect links before acting. “未找到” and “None” mean no supporting item was selected from the sampled evidence, not proof of absence. Optional API failures are noted separately.
