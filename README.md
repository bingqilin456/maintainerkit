# MaintainerKit

Turn one GitHub issue into a **read-only triage brief** in Chinese or English. Run it on a public issue without installing anything on the target repository. It does not post comments, change labels, or run the reported code.

## Try it

Use Node.js 20.12+ and run from the directory containing `triage.ts`. Set these environment variables, or create a local `.env`:

```dotenv
GITHUB_TOKEN=your_read_only_github_token
OPENAI_API_KEY=your_model_api_key
# Optional for a compatible provider:
# OPENAI_BASE_URL=https://your-provider.example/v1
# OPENAI_MODEL=your_structured_output_model
```

```sh
npx tsx triage.ts 'octocat/Hello-World#7'
```

The positional `owner/repo#123` argument remains required and must point to an **issue**, not a pull request. Chinese is the default for backward compatibility. Use `--lang en` for English headings, fallbacks, and model instructions.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --out report.md
```

Reports go to standard output by default. `--out <file>` writes the same Markdown to disk instead, including a trailing newline. The first run of npx may ask to install tsx. The default model is gpt-4o-mini. You pay your model provider for requests. No hosted service is required.

## Run the tests

The CI workflow uses Node.js 24 for built-in TypeScript support. It has no package dependencies.

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI runs those last two commands on every push and pull request.

## What the report means

- **Category and reproduction completeness:** a model assessment of environment, steps, expected behavior and observed behavior; not a probability that the report is correct.
- **Potential duplicates:** selected from up to 50 other recent issues. This is not a search of the entire issue history.
- **Evidence:** keyword-matched file lines with commit-pinned links, candidate commits from recent history, the issue timeline, or merged PRs referenced there, and checks/statuses on linked commits or cross-referenced PR heads. A linked PR's green check does not prove the bug is fixed.
- **Next step:** a suggested action and an editable reply. Nothing is sent to the reporter.

**Privacy and limits:** selected issue text and excerpts from up to eight timeline comments, candidate titles and excerpts, commit messages, check names and code snippets go to the configured model endpoint. Only use repositories you may share with that provider. The model may select irrelevant evidence; inspect links before acting. “未找到” and “None” mean no supporting item was selected from the sampled evidence, not proof of absence. Optional API failures are noted separately. Invalid response fields or evidence IDs trigger at most one format retry.
