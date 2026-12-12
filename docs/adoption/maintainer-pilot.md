# MaintainerKit maintainer pilot

MaintainerKit is an MIT-licensed, read-only CLI for turning a public GitHub
issue or pull request into an evidence packet with links to relevant code,
commits, discussion, and CI. It is intended for inspection by a maintainer,
not for automatic decisions or changes.

This guide describes `gh-triage-brief@0.2.5`. A successful run, an author-run
example, or feedback from this pilot is not by itself proof of independent
adoption, endorsement, correctness, or time saved.

## 60-second credential-free demo

Requirements: Node.js 20.12+ and npm. The command does not require a GitHub
token or a model key, a repository checkout, or a global install. The explicit
npm registry avoids stale mirrors that may not yet list version 0.2.5.

```sh
npx --yes --registry=https://registry.npmjs.org gh-triage-brief@0.2.5 'amannn/action-semantic-pull-request#295' --evidence-only --lang en --format json
```

This is a short inspection path, not a latency benchmark. A first `npx`
download, anonymous GitHub rate limits, or network conditions can make it
slower or prevent a live run. `--evidence-only` skips the model, but it still
contacts GitHub.

A successful run prints a JSON evidence packet. Start with these fields:

- `formatVersion`, `repo`, `targetType`, and `issue.url` identify the packet.
- `pullRequest.headSha`, `pullRequest.changedFiles`, and `pullRequest.merged`
  describe the pull request.
- Each `evidence[]` item has an `id`, `kind`, `label`, `url`, and `excerpt`.
  Open selected links and compare the excerpt with the cited source.
- `collectionLimits` records known sampling caps or optional GitHub API
  failures. An empty array is not proof that the scan was complete.

On 2026-12-12, this command completed in about 8 seconds and returned
`formatVersion: 1`, `targetType: "pr"`, `issue.number: 295`, and
`pullRequest.headSha: "1337dc5030fa93125957053c3bddd98be5056de3"`. Counts and
limits are live GitHub data and may change.

## When it fits, and when it does not

| Usually a fit | Usually not a fit |
| --- | --- |
| A public issue or pull request needs orientation across code, recent commits, related discussion, and CI. | The repository or issue content must remain entirely local, or you are not authorized to send selected excerpts to your configured model provider. |
| You want a local, read-only first pass without installing anything in the target repository or granting it write access. | You need labels, comments, replies, approvals, merges, or other GitHub writes performed automatically. |
| You will inspect the links and treat the output as a sampled packet for human judgment. | You need a complete repository scan, a definitive duplicate search, or proof that an issue is valid or fixed. |
| `--evidence-only` is sufficient, or you are prepared to supply both a read-only GitHub token and a model API key for a full report. | You need authenticated code-search coverage but have no GitHub token, or you expect a full AI report with no model key. |
| The question is narrow enough for bounded evidence: affected files, a recent commit, a linked issue or PR, or observed CI records. | You need MaintainerKit to run tests, reproduce the bug, execute repository code, or verify that a green check means the change is correct. |

Anonymous GitHub API access is limited to 60 requests per hour and is normally
shared with everyone behind the same IP address. Authenticated code search is
not available anonymously. For authenticated runs, use a least-privilege,
read-only GitHub token.

Model output can vary between runs. "None," "not found," or a CI count of zero
means that no supporting item was selected from the sampled evidence; it does
not prove absence.

## Data boundary and read-only scope

### GitHub

MaintainerKit uses GET requests to read public issue or pull request metadata,
selected timeline events, changed files, commits, linked references, and CI
records. If `GITHUB_TOKEN` is set, it is sent to GitHub as a bearer credential.
The CLI does not post comments, apply labels, close issues or pull requests,
approve, merge, or otherwise write to the target repository. It also does not
run code found in the issue, pull request, or repository.

### Model endpoint

In normal triage mode, a second request is sent to the configured
OpenAI-compatible `/chat/completions` endpoint. With default settings, that is
`https://api.openai.com/v1`, and `OPENAI_API_KEY` is sent as a bearer
credential. The request contains:

- pull request metadata when the target is a pull request;
- the issue or pull request title and state;
- the body, truncated to 8,000 characters;
- the last eight discussion comments, each truncated to 700 characters; and
- evidence entries containing an ID, kind, label, and excerpt. These excerpts
  may contain selected issue text, code lines, file patches, commit messages, or
  CI labels.

`--evidence-only` does not make the model request. It still reads GitHub and
may print the returned issue text, discussion, code excerpts, and CI data to
standard output. Do not use this mode as a guarantee of network isolation or
data confidentiality. The configured model provider's retention and privacy
terms apply to normal triage data.

### Local files and guarantees

Without `--out`, output goes to standard output. With `--out <file>`, the CLI
writes only that local file. "Read-only" here means no write to the target
GitHub repository; it does not mean that no network request is made or that
the tool independently verifies every statement.

The packet is sampled and bounded. Known caps and optional API failures should
appear in `collectionLimits`, but downstream interpretation should still be
verified against the linked GitHub pages. See the project's
[security policy](https://github.com/bingqilin456/maintainerkit/blob/main/SECURITY.md)
for the broader threat model.

## Copyable feedback request

The message below can be sent to an individual maintainer. It is deliberately
private-first: no public post, star, review, endorsement, or response is
requested.

```text
Subject: Private trial invitation for a read-only issue/PR triage CLI

Hi [name],

I maintain MaintainerKit, an MIT-licensed CLI that creates a read-only evidence
packet for a public GitHub issue or pull request. It links selected code,
commits, discussion, and CI, and it does not write to the repository, post a
comment, change labels, approve, or merge.

If you have a public issue or pull request where that kind of orientation would
be useful, you are welcome to try it privately first. No public post, star,
endorsement, or response is expected, and you can share feedback only with me.

The shortest credential-free check is:

npx --yes --registry=https://registry.npmjs.org gh-triage-brief@0.2.5 'owner/repo#123' --evidence-only --lang en --format json

Replace only the quoted target. --evidence-only skips the model request, but it
still contacts GitHub. The output is sampled, not a complete scan, and links
should be checked before relying on them.

If you try it, useful feedback includes one evidence link or excerpt that helped,
one missing or confusing result, any collectionLimits value, and whether you
would use it again. If you prefer private feedback, reply privately to me. If
you are comfortable posting public information only, the repository template is
here:

https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md

Please do not put tokens, private repositories or issues, customer data, or
confidential logs in the public template.
```

## Feedback template and verifiable result fields

Use the [maintainer feedback template](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)
only for public information. If the maintainer prefers to keep the trial and
feedback private, use the private channel that sent the invitation instead.

The public template asks for:

- MaintainerKit version;
- public target and command;
- evidence that helped and why;
- evidence that was missing or confusing;
- collection limits or installation/authentication problems; and
- whether the maintainer would try another case.

When recording a result, include these fields so another person can reproduce
the observation:

| Field | Verification |
| --- | --- |
| Package and runtime | Record the `gh-triage-brief` version, Node.js version, command, and run time. Do not include secret environment values. |
| Target | Compare `repo`, `targetType`, `issue.number`, and `issue.url` with the public GitHub page. |
| Pull request identity | Compare `pullRequest.headSha`, `pullRequest.changedFiles`, and `pullRequest.merged` with the pull request. |
| Evidence | For one selected item, record `id`, `kind`, `label`, `url`, and whether the excerpt matches the linked GitHub page. |
| Collection completeness | Copy `collectionLimits` exactly. Distinguish an observed sampling cap or API failure from proof that no result exists. |
| Full report only | In model mode, inspect `report.category`, `report.repro`, `report.missing`, `report.duplicates`, `report.code`, `report.commit`, `report.ci`, `report.next`, and `report.reply`; these are model selections and still require human verification. |

Do not use stars, package downloads, a successful demo, or an author self-test
as a claim that a maintainer adopted MaintainerKit. A real trial begins when a
maintainer chooses to run it on their own case and reports a concrete result.
