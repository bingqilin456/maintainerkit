# Public-case reproducibility matrix

## Current published release 0.2.5

These are author acceptance results, not third-party adoption. npm's latest
[`gh-triage-brief`](https://www.npmjs.com/package/gh-triage-brief) is `0.2.5`,
and its installed bin name is `gh-triage-brief`. The local suite passed 42/42
tests, and [CI run 48923765812](https://github.com/bingqilin456/maintainerkit/actions/runs/48923765812)
is green. The public npm package completed an evidence-only smoke run on Windows
against [PR #295](https://github.com/amannn/action-semantic-pull-request/pull/295)
with head SHA `1337dc5030fa93125957053c3bddd98be5056de3`.

These are author-run checks against public GitHub data on 2026-12-11 with mixed MaintainerKit versions (0.1.0, 0.2.0, 0.2.1, and 0.2.2) and Node.js 24.11.1. The version and author-run details in each row apply to that row; an older baseline is not a statement that its version is current. These are observations, not a rollout, adoption, outreach, endorsement, or general performance claim. Counts can drift as public data changes and may be capped by collection limits. A CI record is not proof that a change is correct.

Run the commands from the repository root. The single-quoted arguments work in both PowerShell and POSIX shells. For public evidence-only runs, `GITHUB_TOKEN` is optional, although anonymous GitHub access is limited to 60 requests per hour and normally shared with everyone behind the same IP. An authenticated, read-only token raises that limit and enables code-search coverage. Full AI reports also require `OPENAI_API_KEY`. Collection limits describe bounded evidence, not a complete scan.

### v0.2.2 baseline author-run pilot

At DebateForge public main SHA [`ebf4aa0566726c1f7cd0d8e4b8f0186bace20482`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), released v0.2.2 in evidence-only mode did not include the explicitly cited [`frontend/src/styles/theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) for [Issue #42](https://github.com/bingqilin456/DebateForge/issues/42), and did not include the explicitly cited [`README.md`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/README.md) for [Issue #44](https://github.com/bingqilin456/DebateForge/issues/44). Both files were independently verified present at that SHA. This released-baseline omission motivated v0.2.3; no post-fix result is claimed here. These are author-run observations, not independent adoption.

| Public case | Command | Locally observed result | Scope |
| --- | --- | --- | --- |
| [Issue #294](https://github.com/amannn/action-semantic-pull-request/issues/294) | `npx tsx triage.ts 'amannn/action-semantic-pull-request#294' --lang en --evidence-only --format json` | `targetType` was `issue`; the packet contained 93 evidence items; one linked merge-commit label began with `800da4c`; `collectionLimits` was empty. | Exercises issue evidence collection and timeline-linked merge discovery. It does not show that the report predicted the fix when the issue was filed, or that a timeline association alone establishes causation. |
| [PR #295](https://github.com/amannn/action-semantic-pull-request/pull/295) | `npx tsx triage.ts 'amannn/action-semantic-pull-request#295' --lang en --evidence-only --format json` | `formatVersion` was `1`; `targetType` was `pr`; the PR had 2 changed files, 1 commit, and 1 linked Issue (#294); there were no CI records; `pullRequest.headSha` was `1337dc5030fa93125957053c3bddd98be5056de3`; `collectionLimits` was empty. | Exercises PR metadata, changed-file, commit, and referenced-issue collection. Missing CI is an observed data condition, not evidence that the PR was untested or correct. |
| [PR #295 full triage](https://github.com/amannn/action-semantic-pull-request/pull/295) | `npx tsx triage.ts 'amannn/action-semantic-pull-request#295' --lang en --format json` | Before the local prompt repair, model JSON failed validation on invalid duplicate and CI evidence IDs. After the repair, the report category was `bug fix`, it referenced #294, selected 0 CI records, and included a reply. | Exercises structured-output validation. The current-source command records only the post-repair result; it does not establish whether that first successful run itself received a retry. The pre-repair failure is a historical local observation. Model wording may vary between runs. |
| [CLI PR #15306](https://github.com/cli/cli/pull/15306) | `npx tsx triage.ts 'cli/cli#15306' --lang en --evidence-only --format json` | The PR had 2 changed files, 1 commit, and 12 CI records on head `b9fc8ef0dca723e85a82dcf652ddb9b170b15d27`; `collectionLimits` was empty. One local sample took 7.1 seconds. | Exercises collection on a larger public project. The timing is one sample, not a benchmark, and the CI records do not establish correctness. |
| [changesets PR #2411](https://github.com/changesets/changesets/pull/2411) | `npx tsx triage.ts 'changesets/changesets#2411' --lang en --evidence-only --format json` | For the removed `eslint.config.js`, the evidence-only output used the exact pinned blob URL <https://github.com/changesets/changesets/blob/e7b07117723c9c24568a48a35638aa582958315e/eslint.config.js>. | Exercises only the removed-file URL regression: the link is a verified earlier-version blob, not a head-relative URL. It is not a review of the pull request or a claim about the change's correctness. |
| **v0.2.1 author-run regression: [DebateForge #44](https://github.com/bingqilin456/DebateForge/issues/44)** | `npx tsx triage.ts 'bingqilin456/DebateForge#44' --lang en --evidence-only --format json` | At commit [`ebf4aa0566726c1f7cd0d8e4b8f0186bace20482`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), v0.2.0 linked the [Go package/import lines](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/backend/internal/debate/neon_dojo.go) and the [Vue import line](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/components/debate/FirstTurnPanel.vue). With the same command, the root-tested v0.2.1 candidate resolved the Go match to the verified [`collectDojoEvidence` declaration](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/backend/internal/debate/neon_dojo.go#L231) and kept `FirstTurnPanel.vue` file-only; those assertions succeeded. | Author-run local regression evidence only. It makes no claim of cause, adoption, or benchmark performance. |

### v0.2.3 author-run self-test acceptance

> **Attribution and scope:** On 2026-12-11, the author self-tested against the author's own public repository, [`bingqilin456/DebateForge`](https://github.com/bingqilin456/DebateForge). These are author-run acceptance observations. They are not independent third-party adoption, endorsement, or evidence of external use.

For released [MaintainerKit v0.2.3](https://github.com/bingqilin456/maintainerkit/releases/tag/v0.2.3), at baseline/tag commit [`791521be19708da8b7e54b37b03df72774c459c6`](https://github.com/bingqilin456/maintainerkit/commit/791521be19708da8b7e54b37b03df72774c459c6), the self-test's DebateForge file evidence remained pinned to public source commit [`ebf4aa0566726c1f7cd0d8e4b8f0186bace20482`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482):

- For [DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42), the explicitly cited [`frontend/src/styles/theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) was retained as a single commit-pinned file-level link with no `#L` line anchor; `collectionLimits` was empty.
- For [DebateForge #44](https://github.com/bingqilin456/DebateForge/issues/44), the explicitly cited root-level backticked [`README.md`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/README.md) was retained as a single commit-pinned file-level link with no `#L` line anchor. The Go symbol still matched [`neon_dojo.go#L231`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/backend/internal/debate/neon_dojo.go#L231); `collectionLimits` was empty.
- The author-run test suite passed 38/38 unit tests, and [CI run 48803730186](https://github.com/bingqilin456/maintainerkit/actions/runs/48803730186) passed.
- The public package `maintainerkit-0.2.3.tgz` had SHA256 `DB463872231BF1D77358344636A5BA51A67DD7FCE8B998BC1F5384FAAD34BD74` and passed `npm exec` acceptance testing on Windows and Linux with Node.js v20.19.5.

### v0.2.4 author-run self-test acceptance

> **Attribution and scope:** On 2026-12-11, the author self-tested against the author's own public repository, [`bingqilin456/DebateForge`](https://github.com/bingqilin456/DebateForge). These are author-run acceptance observations. They are not independent third-party adoption, endorsement, or evidence of external use.

Released [MaintainerKit v0.2.4](https://github.com/bingqilin456/maintainerkit/releases/tag/v0.2.4) corresponds to tag commit [`e00437bcb3b77ec0ff6b2a300532b2f575964bd7`](https://github.com/bingqilin456/maintainerkit/commit/e00437bcb3b77ec0ff6b2a300532b2f575964bd7). The author verified the public package `maintainerkit-0.2.4.tgz`, with SHA256 `1E7068FC7CF0E6C97CDDE960856819B65465D2B49C8E83E1360C99A09D2C33C9`, through `npm exec` acceptance testing on Windows and Linux with Node.js v20.19.5. The author-run test suite passed 40/40 unit tests, and [CI run 48806635018](https://github.com/bingqilin456/maintainerkit/actions/runs/48806635018) passed.

The acceptance run passed the complete GitHub Issue URL with query parameters and an anchor, <https://github.com/bingqilin456/DebateForge/issues/42/?from=cli#issue-top>, using `--evidence-only --format json --lang en`. MaintainerKit correctly resolved it to `bingqilin456/DebateForge` issue `#42`; `collectionLimits` was empty. The explicitly cited [`frontend/src/styles/theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css) was retained as a file-level link pinned to DebateForge commit [`ebf4aa0566726c1f7cd0d8e4b8f0186bace20482`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482), with no `#L` line anchor. These remain author-run observations, not independent adoption.

### Cross-repository replay (v0.2.1)

On 2026-12-11, an author ran authenticated `--evidence-only` checks with Node.js 24.11.1 from released MaintainerKit v0.2.1 at source commit [`1e6e2bf7f85e36581ab81c0d54e6224d35178c6e`](https://github.com/bingqilin456/maintainerkit/commit/1e6e2bf7f85e36581ab81c0d54e6224d35178c6e). For each pull request, the packet's `headSha`, changed-file `filename` set, and `blob_url` values were compared with direct GitHub REST pull detail and the first 50 pull-request files. Related closing references were checked through GitHub pull-request metadata/text; the CI counts below are sampled records from the authenticated packet.

All six head SHAs independently matched. Across the six rows, 62/62 sampled file links matched, and 4/4 asserted related Issues matched. The two N/A cells mean no related-Issue assertion was made; they do not assert absence.

| Pull request | Head SHA matched | Files / blob URLs | Related Issue | CI records |
| --- | --- | --- | --- | --- |
| [pallets/flask#6133](https://github.com/pallets/flask/pull/6133) | [`89992954ec71b594b1b911f98977cdc8ad46a057`](https://github.com/pallets/flask/commit/89992954ec71b594b1b911f98977cdc8ad46a057) | 3/3 | [#3193](https://github.com/pallets/flask/issues/3193) | 12 |
| [pallets/flask#6095](https://github.com/pallets/flask/pull/6095) | [`5ce121dd841e2dc2594d0ed3954278f4101d3521`](https://github.com/pallets/flask/commit/5ce121dd841e2dc2594d0ed3954278f4101d3521) | 2/2 | [#6071](https://github.com/pallets/flask/issues/6071) | 12 |
| [vitejs/vite#24382](https://github.com/vitejs/vite/pull/24382) | [`76362c09bfd9b23827ad190c351d2b4a5396624e`](https://github.com/vitejs/vite/commit/76362c09bfd9b23827ad190c351d2b4a5396624e) | 3/3 | [#23704](https://github.com/vitejs/vite/issues/23704) | 13 |
| [amannn/action-semantic-pull-request#295](https://github.com/amannn/action-semantic-pull-request/pull/295) | [`1337dc5030fa93125957053c3bddd98be5056de3`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) | 2/2 | [#294](https://github.com/amannn/action-semantic-pull-request/issues/294) | 0 (run succeeded) |
| [cli/cli#15306](https://github.com/cli/cli/pull/15306) | [`b9fc8ef0dca723e85a82dcf652ddb9b170b15d27`](https://github.com/cli/cli/commit/b9fc8ef0dca723e85a82dcf652ddb9b170b15d27) | 2/2 | N/A | 12 |
| [changesets/changesets#2411](https://github.com/changesets/changesets/pull/2411) | [`b964453121f92c8e1ec37fa369562af951647c04`](https://github.com/changesets/changesets/commit/b964453121f92c8e1ec37fa369562af951647c04) | 50 of 51; 50/50 links | N/A | 13 |

The v0.2.1 baseline changesets packet returned 50 file records while direct pull detail reported 51 changed files. All 50 returned `blob_url` values matched the REST page, including the removed [`eslint.config.js`](https://github.com/changesets/changesets/blob/e7b07117723c9c24568a48a35638aa582958315e/eslint.config.js) link to its earlier-version blob. v0.2.1 emitted no `collectionLimits` note for that 50-record cap; this observed documentation defect motivated v0.2.2. A separately authenticated v0.2.2 live replay of changesets#2411 reported `collectionLimits` files `50 of 51` and CI check runs `12 of 20`; the removed `eslint.config.js` pinned original URL remained correct. A second authenticated v0.2.2 live replay of pallets/flask#6133 in `zh` reported CI check runs `12 of 14`. The earlier statement that "this replay did not verify a post-fix result" is limited to the v0.2.1 baseline; the v0.2.2 observations are separate replay results. These are author-run results, not evidence of independent adoption or endorsement.

A Vite #24382 attempt failed during fetch before producing packet data; one rerun succeeded. A separate initial amannn #295 attempt returned partial file evidence; a healthy replay matched the row above. These failed or partial attempts are not counted as successful replay results, and GitHub data may drift after 2026-12-11. This is a spot check, not evidence of a real adopter, population-level accuracy, a root cause, complete CI coverage, or time savings.

Set `GITHUB_TOKEN` in the environment without printing it, check out the released source commit, and run this cross-platform template from the repository root:

```sh
npx tsx triage.ts '<owner>/<repo>#<number>' --lang en --evidence-only --format json
```

For a direct comparison, these optional authenticated GitHub CLI commands return the pull detail and first 50 files:

```sh
gh api 'repos/<owner>/<repo>/pulls/<number>'
gh api 'repos/<owner>/<repo>/pulls/<number>/files?per_page=50&page=1'
```

### Credential-free PR #295 evidence excerpt

> **Attribution and scope:** This is a concise excerpt of the author-run MaintainerKit 0.1.0 observation recorded in the [PR #295](https://github.com/amannn/action-semantic-pull-request/pull/295) row above. It is not upstream endorsement, independent verification, independent adoption, or official approval. It is kept in this document so readers can inspect one observed result when credentials are unavailable or a live run is rate-limited.

**Observed excerpt:** `formatVersion` was `1`; `targetType` was `pr`; the PR had 2 changed files, including [src/parseConfig.js](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js), 1 commit, and 1 linked [Issue #294](https://github.com/amannn/action-semantic-pull-request/issues/294); there were no CI records; and `collectionLimits` was empty. The zero CI count is an observed data condition, not evidence that the upstream pull request was untested or incorrect.

## Manual reproduction check

1. The historical commands above were recorded with the version named in their row. Choose the matching version above for each reproduction. For the v0.2.1 cross-repository replay, use its released source commit and the command template above. Public evidence-only runs can use GitHub anonymously; add a read-only `GITHUB_TOKEN` if the shared limit blocks them or if code-search coverage is needed. Add `OPENAI_API_KEY` only for the full-triage row. Never print or commit either secret.
2. Run the evidence-only commands first. In each JSON packet, check `formatVersion`, `targetType`, the case-specific counts, `collectionLimits`, the linked Issue, and the PR head SHA against the public links above.
3. Run the full-triage command and inspect `report.category`, the reference to #294, `report.ci`, and the presence of `report.reply`. Do not write generated reports into the repository.
4. Record the MaintainerKit version, Node.js version, command, and non-secret output if a result differs. To report a reproducible problem or suggest a documentation improvement, use the repo-owned [release feedback template](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md); do not do so automatically.
