# Retrospective: does the report find the recorded fix?

**Case:** [action-semantic-pull-request #294](https://github.com/amannn/action-semantic-pull-request/issues/294), a closed regression. This is an author-run check on public data, not use or endorsement by the upstream maintainers.

## Reference facts recorded before evaluating the change

- A [participant linked the intended fix](https://github.com/amannn/action-semantic-pull-request/issues/294#issuecomment-3211836289). [PR #295](https://github.com/amannn/action-semantic-pull-request/pull/295) merged as [800da4c](https://github.com/amannn/action-semantic-pull-request/commit/800da4c97f618e44f972ff9bc21ab5daecc97773). A [release comment](https://github.com/amannn/action-semantic-pull-request/issues/294#issuecomment-3213342353) identifies v6.1.1.
- [PR #293](https://github.com/amannn/action-semantic-pull-request/pull/293) also appears in the timeline, but was **not** merged. Its API merge SHA is not evidence of a completed merge.

**Pass condition:** the Commit section links to #295's actual merge SHA and does not present #293 as merged. It need not identify a source line or CI run in order to pass this specific check.

## Reproduce

```sh
npx tsx triage.ts 'amannn/action-semantic-pull-request#294'
```

At baseline `c9ad14f` the live report had no commit evidence and requested more configuration. Adding discussion excerpts alone improved the advice but did not reliably surface the merge. The CLI now retains the merge record independently of model selection. A timeline association on its own still does not establish causation.

This is a check of present-day evidence retrieval. Historical comments include the answer, so it is **not** a test of predicting the fix at issue creation, duplicate accuracy, or time saved versus a human.
