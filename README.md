# MaintainerKit

Turn one GitHub issue into a **read-only, Chinese-language triage brief**. Run it on a public issue without installing anything on the target repository. It does not post comments, change labels, or run the reported code.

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

Select an **issue**, not a pull request. The first run of npx may ask to install tsx. The default model is gpt-4o-mini. Reports go to standard output; to keep one, append `> report.md`. You pay your model provider for requests. No hosted service or Actions workflow is required.

## What the report means

- **Category and reproduction completeness:** a model assessment of environment, steps, expected behavior and observed behavior; not a probability that the report is correct.
- **Potential duplicates:** selected from up to 50 other recent issues. This is not a search of the entire issue history.
- **Evidence:** keyword-matched file lines with commit-pinned links, candidate commits from recent history, the issue timeline, or merged PRs referenced there, and checks/statuses on linked commits or cross-referenced PR heads. A linked PR's green check does not prove the bug is fixed.
- **Next step:** a suggested action and an editable reply. Nothing is sent to the reporter.

**Privacy and limits:** selected issue text and excerpts from up to eight timeline comments, candidate titles and excerpts, commit messages, check names and code snippets go to the configured model endpoint. Only use repositories you may share with that provider. The model may select irrelevant evidence; inspect links before acting. “未找到” means no supporting item was selected from the sampled evidence, not proof of absence. Optional API failures are noted separately. Invalid response fields or evidence IDs trigger at most one format retry.
