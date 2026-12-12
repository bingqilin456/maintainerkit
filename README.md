# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

Turn a GitHub issue or pull request into a read-only triage brief with links to code, commits and CI. Output is available in Chinese and English. The command never writes to the repository, posts comments, changes labels, approves or merges pull requests, or runs the reported code.

[See a real PR example before installing (English / 中文)](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/intro.md)

## Try it in one command

Requires Node.js 20.12+ and npm.

Use [gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief). The `maintainerkit` package on npm belongs to another project.

The first command is a credential-free evidence check. It reads public GitHub data and prints an evidence packet; it does not call a model.

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

The `--registry` option makes `npx` use the official npm registry instead of a possibly stale configured mirror.

`--evidence-only` still reads GitHub, so anonymous GitHub limits can block a live run.

The second command generates a complete model triage report. Set both `GITHUB_TOKEN` and `OPENAI_API_KEY` first. The GitHub Release command below remains the fallback entry point.

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

Its first run downloads the public v0.2.6 tarball from GitHub and caches it with npm; no checkout or global install is needed. Output is sampled and bounded, not a full repository scan or independent verification.

Replace only the quoted target with a full Issue or PR URL, such as `https://github.com/amannn/action-semantic-pull-request/issues/294` or `https://github.com/amannn/action-semantic-pull-request/pull/295/files`. Trailing `/files`, `/commits`, `/checks`, query strings, and fragments are accepted.

To use the npm entry point for the full report, set both environment variables and remove `--evidence-only` from the first command.

### Tried it?

- **It helped:** tell us which evidence or report field made the difference.
- **It was confusing:** point to the command, field, or wording that was unclear.
- **It did not run:** include the public target, command, and non-secret error output.

Use the [maintainer feedback template](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md). Do not include access tokens, private repositories, or other private data. For a guided first trial and the data boundary, see the [maintainer pilot](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md).

## Sample evidence

The examples below come from author-run self-tests. They show observed output, not independent adoption, endorsement, or correctness verification.

In v0.2.6, up to three full same-repository commit links from the issue body and comments are verified as references, not as confirmed fixes.

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42):** on the same commit, [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), the code evidence count fell from 22 in v0.2.4 to 7 in v0.2.5. Here is one commit-pinned link from each of the three issue-cited paths: [`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) (file-level), [`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713), and [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385). Neither run recorded a collection limit. The smaller sample is not proof that all seven links are correct or relevant.
- **PR #295:** This is a v0.1.0 author observation. The [public record](https://github.com/amannn/action-semantic-pull-request/pull/295) associates the PR with 2 changed files, including pinned [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js), 1 commit at [`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3), and linked issue [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294). The excerpt recorded 0 CI records and no collection limits; that does not mean the PR was untested or correct.

Inspect the [full PR #295 excerpt](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt) or [public validation details](docs/validation/public-cases.md). If one evidence link is missing or unhelpful, report that link, without private data, through the repo-owned [feedback template](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md).

## Authentication and limits

`GITHUB_TOKEN` is optional for public `--evidence-only` runs, but recommended. Anonymous GitHub API access is limited to 60 requests per hour, and the allowance is usually shared with everyone behind the same IP address. That limit can prevent a live run even when the package downloaded successfully. Use a read-only token for authenticated limits.

GitHub's authenticated code-search endpoint cannot be used anonymously. A run without a token therefore has no code-search coverage, and any resulting collection limit belongs in the evidence packet.

In v0.2.5, when an issue cites repository source paths verified in the permitted tree, code candidates are limited to those named files and generic code search is skipped. Verified stylesheets and Markdown remain file-only evidence, so the path-keyword fallback and authenticated code search still apply. Without a verified explicit source path, that fallback remains.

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

The first-run command does not install MaintainerKit permanently. Install the public v0.2.6 tarball only if you want an ongoing `maintainerkit` command:

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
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
