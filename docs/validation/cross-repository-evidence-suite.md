# Cross-repository evidence-only regression suite

## Scope and attribution

This document records an author-run regression of MaintainerKit v0.2.5 on
2026-12-12. It checks that the local evidence-only CLI can parse, collect, and
serialize 20 public GitHub targets. It is not third-party adoption, an
accuracy benchmark, a coverage measurement, an endorsement, or a performance
promise. The result reflects the public GitHub data observed during this run
and can drift later.

All GitHub operations were read-only. No target repository was modified,
commented on, or submitted to. No GitHub Action was changed or added, and no
commit or push was made for this validation.

## Run environment

- MaintainerKit version: `0.2.5`
- Local source commit: `a1764e9a86fd37bacb9f95f042a849c2d215a72d`
- Node.js: `v24.11.1`
- Date: 2026-12-12
- Mode: `--evidence-only --format json`, with `--lang en`
- GitHub access: authenticated read-only REST requests

The CLI loaded `.env` with `process.loadEnvFile(".env")`. `GITHUB_TOKEN` was
used only to authorize GitHub reads and was never printed or persisted in the
results. `OPENAI_API_KEY` was not needed because evidence-only mode does not
call the model. Anonymous GitHub API access is limited to 60 requests per hour
per IP and is commonly exhausted faster on shared networks; an authenticated
token raises the applicable limit and enables authenticated code search.

## Target selection

The suite uses 10 public, active repositories across Python, JavaScript and
TypeScript, Go, Rust, and C++/runtime ecosystems. For each repository, I
selected the newest non-bot Issue and newest non-draft PR by GitHub `created_at`
from `state=all` listings. The Issue listing excluded records with
`pull_request`. All 20 selected targets were created within 43 days of the run.
The target numbers and PR head SHAs below make the selection inspectable even
if titles, state, or later commits change.

| Repository | Ecosystem | Recent Issue | Recent PR |
| --- | --- | --- | --- |
| [pallets/flask](https://github.com/pallets/flask) | Python web framework | [#6190](https://github.com/pallets/flask/issues/6190) | [#6176](https://github.com/pallets/flask/pull/6176) |
| [vitejs/vite](https://github.com/vitejs/vite) | JavaScript / TypeScript | [#24402](https://github.com/vitejs/vite/issues/24402) | [#24404](https://github.com/vitejs/vite/pull/24404) |
| [cli/cli](https://github.com/cli/cli) | Go | [#15316](https://github.com/cli/cli/issues/15316) | [#15317](https://github.com/cli/cli/pull/15317) |
| [changesets/changesets](https://github.com/changesets/changesets) | JavaScript / TypeScript | [#2430](https://github.com/changesets/changesets/issues/2430) | [#2436](https://github.com/changesets/changesets/pull/2436) |
| [nodejs/node](https://github.com/nodejs/node) | JavaScript / C++ runtime | [#68197](https://github.com/nodejs/node/issues/68197) | [#68207](https://github.com/nodejs/node/pull/68207) |
| [pnpm/pnpm](https://github.com/pnpm/pnpm) | Node.js package manager | [#18896](https://github.com/pnpm/pnpm/issues/18896) | [#18899](https://github.com/pnpm/pnpm/pull/18899) |
| [amannn/action-semantic-pull-request](https://github.com/amannn/action-semantic-pull-request) | JavaScript GitHub Action | [#328](https://github.com/amannn/action-semantic-pull-request/issues/328) | [#329](https://github.com/amannn/action-semantic-pull-request/pull/329) |
| [kubernetes-sigs/kustomize](https://github.com/kubernetes-sigs/kustomize) | Go | [#6401](https://github.com/kubernetes-sigs/kustomize/issues/6401) | [#6400](https://github.com/kubernetes-sigs/kustomize/pull/6400) |
| [rust-lang/cargo](https://github.com/rust-lang/cargo) | Rust | [#17893](https://github.com/rust-lang/cargo/issues/17893) | [#17897](https://github.com/rust-lang/cargo/pull/17897) |
| [denoland/deno](https://github.com/denoland/deno) | Rust / TypeScript runtime | [#37333](https://github.com/denoland/deno/issues/37333) | [#37336](https://github.com/denoland/deno/pull/37336) |

## Results

All 20 targets passed on the first attempt: **20 succeeded, 0 failed, 0
retries**. The aggregate packet contained 1,090 evidence records:
`issue=506`, `commit=235`, `code=222`, and `ci=127`.

Each result parsed as JSON and had `formatVersion: 1`, the expected `repo` and
`targetType`, the expected `issue.number`, an `evidence` array, and a
`collectionLimits` array. Every PR also contained a valid 40-character
`pullRequest.headSha`.

| Target | Type | Result | PR `headSha` | Evidence total | Evidence kinds | `collectionLimits` |
| --- | --- | --- | --- | ---: | --- | --- |
| [pallets/flask#6190](https://github.com/pallets/flask/issues/6190) | issue | pass | — | 73 | `code=3, commit=20, issue=50, ci=0` | none |
| [pallets/flask#6176](https://github.com/pallets/flask/pull/6176) | pr | pass | `bfc8f983871dcadf0492578d9ab72d951b34c19c` | 15 | `code=1, commit=1, issue=0, ci=13` | `CI check runs (commit bfc8f98387): sampled 12 of 13 deterministically; no pagination or extra request was attempted.` |
| [vitejs/vite#24402](https://github.com/vitejs/vite/issues/24402) | issue | pass | — | 86 | `code=16, commit=20, issue=50, ci=0` | none |
| [vitejs/vite#24404](https://github.com/vitejs/vite/pull/24404) | pr | pass | `b5a77017e4d37e73477cc3b2f001dadc4b38914e` | 18 | `code=4, commit=1, issue=1, ci=12` | `CI check runs (commit b5a77017e4): sampled 12 of 33 deterministically; no pagination or extra request was attempted.` |
| [cli/cli#15316](https://github.com/cli/cli/issues/15316) | issue | pass | — | 99 | `code=29, commit=20, issue=50, ci=0` | none |
| [cli/cli#15317](https://github.com/cli/cli/pull/15317) | pr | pass | `9551184a5ade1fb72ee3e77439ecbaff608cb636` | 16 | `code=2, commit=1, issue=1, ci=12` | `CI check runs (commit 9551184a5a): sampled 12 of 14 deterministically; no pagination or extra request was attempted.` |
| [changesets/changesets#2430](https://github.com/changesets/changesets/issues/2430) | issue | pass | — | 87 | `code=3, commit=20, issue=50, ci=14` | `CI check runs (commit ae21741a4e): sampled 12 of 20 deterministically; no pagination or extra request was attempted.` |
| [changesets/changesets#2436](https://github.com/changesets/changesets/pull/2436) | pr | pass | `8c397fdefecb3be0210dd272ab5509ff9c118acd` | 16 | `code=1, commit=2, issue=0, ci=13` | `CI check runs (commit 8c397fdefe): sampled 12 of 20 deterministically; no pagination or extra request was attempted.` |
| [nodejs/node#68197](https://github.com/nodejs/node/issues/68197) | issue | pass | — | 92 | `code=22, commit=20, issue=50, ci=0` | none |
| [nodejs/node#68207](https://github.com/nodejs/node/pull/68207) | pr | pass | `21d388dca941db53c1a0c4c763dd6a31f13b45b6` | 14 | `code=1, commit=1, issue=0, ci=12` | `CI check runs (commit 21d388dca9): sampled 12 of 28 deterministically; no pagination or extra request was attempted.` |
| [pnpm/pnpm#18896](https://github.com/pnpm/pnpm/issues/18896) | issue | pass | — | 103 | `code=21, commit=20, issue=50, ci=12` | `CI check runs (commit 9e14677ce8): sampled 12 of 73 deterministically; no pagination or extra request was attempted.` |
| [pnpm/pnpm#18899](https://github.com/pnpm/pnpm/pull/18899) | pr | pass | `11b75058e0ad956b3949dcd02fc2a44616175687` | 49 | `code=21, commit=16, issue=0, ci=12` | `CI check runs (commit 11b75058e0): sampled 12 of 70 deterministically; no pagination or extra request was attempted.` |
| [amannn/action-semantic-pull-request#328](https://github.com/amannn/action-semantic-pull-request/issues/328) | issue | pass | — | 85 | `code=15, commit=20, issue=50, ci=0` | none |
| [amannn/action-semantic-pull-request#329](https://github.com/amannn/action-semantic-pull-request/pull/329) | pr | pass | `02f5747767d0cd76d9918d7f2b776bb41761a40f` | 18 | `code=3, commit=2, issue=1, ci=12` | `CI check runs (commit 02f5747767): sampled 12 of 14 deterministically; no pagination or extra request was attempted.` |
| [kubernetes-sigs/kustomize#6401](https://github.com/kubernetes-sigs/kustomize/issues/6401) | issue | pass | — | 94 | `code=24, commit=20, issue=50, ci=0` | none |
| [kubernetes-sigs/kustomize#6400](https://github.com/kubernetes-sigs/kustomize/pull/6400) | pr | pass | `19d33436758e24d27efbbfbac3872e186ad70c68` | 7 | `code=2, commit=1, issue=1, ci=3` | none |
| [rust-lang/cargo#17893](https://github.com/rust-lang/cargo/issues/17893) | issue | pass | — | 94 | `code=24, commit=20, issue=50, ci=0` | none |
| [rust-lang/cargo#17897](https://github.com/rust-lang/cargo/pull/17897) | pr | pass | `48632f19925883d418b545e042068d4dd70fdda3` | 28 | `code=6, commit=9, issue=1, ci=12` | `CI check runs (commit 48632f1992): sampled 12 of 30 deterministically; no pagination or extra request was attempted.` |
| [denoland/deno#37333](https://github.com/denoland/deno/issues/37333) | issue | pass | — | 92 | `code=22, commit=20, issue=50, ci=0` | none |
| [denoland/deno#37336](https://github.com/denoland/deno/pull/37336) | pr | pass | `0021e13708f458abcffe95b35adc25873929dd1b` | 4 | `code=2, commit=1, issue=1, ci=0` | none |

## Collection limits

`collectionLimits` is not an error channel. It records where the collector
used a bounded sample instead of paginating or issuing additional requests.
An empty array means that the run did not report such a limit; it does not
mean that collection was exhaustive.

Ten of the 20 packets had one note each. The most frequent, and the only
observed, category was **CI check-run sampling: 10 occurrences**. In each case
the collector deterministically selected 12 check runs from the reported
total. No changed-file cap, commit cap, linked-PR cap, or truncated-tree note
was reported in these 20 packets.

| CI sample total | Occurrences |
| ---: | ---: |
| 13 | 1 |
| 14 | 2 |
| 20 | 2 |
| 28 | 1 |
| 30 | 1 |
| 33 | 1 |
| 70 | 1 |
| 73 | 1 |

The two Issue packets with CI limits, changesets#2430 and pnpm#18896, obtained
that CI from commit SHAs explicitly associated with the Issue. The note is a
sampling boundary, not evidence that every check passed or that a linked PR
proves correctness.

## Reproduce

Run from this repository's root at the SHA recorded above. The CLI itself loads
`.env` when present, so no command below prints or exports the token value.
For PowerShell, write the temporary JSON outside the repository:

```powershell
$out = Join-Path ([IO.Path]::GetTempPath()) '<target-safe-name>.json'
node triage.ts '<owner/repo>#<number>' --lang en --evidence-only --format json > $out
```

For a POSIX shell:

```sh
out="${TMPDIR:-/tmp}/<target-safe-name>.json"
node triage.ts '<owner/repo>#<number>' --lang en --evidence-only --format json > "$out"
```

Then inspect these required fields in the temporary JSON:

1. `formatVersion` is `1`.
2. `repo` and `targetType` match the target link.
3. `issue.number` matches the linked Issue or PR number.
4. `evidence` and `collectionLimits` are arrays.
5. For every PR, `pullRequest.headSha` is a 40-character SHA.

Retry a failed command once, preserving both the failed output and retry output.
Do not delete a failed sample to make the suite appear complete.

## Limitations

This is a connectivity and schema regression on public data, not a
population-level test. Counts depend on the repository at read time, and code
search, timeline availability, check-run retention, and repository size can
change later. The PR head SHAs pin the reviewed head observed during this run,
not the repository's current branch. CI records show collected statuses, not
whether a change is correct. The suite does not establish that MaintainerKit
predicted a fix, saved time, is complete, or has been independently adopted.
