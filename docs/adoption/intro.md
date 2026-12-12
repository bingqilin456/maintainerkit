# MaintainerKit: evidence-first triage, with no model in the loop

MaintainerKit is an early, MIT-licensed maintenance triage project: https://github.com/bingqilin456/maintainerkit

The strict `--evidence-only` mode is deliberately read-only. It makes no model calls and runs no repository commands. The aim is simple: keep the evidence visible and separate it from inference.

The npm demo requires Node 20.12 or later:

```bash
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.5 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

In the author’s personal sample of [#295](https://github.com/amannn/action-semantic-pull-request/pull/295), with [#294](https://github.com/amannn/action-semantic-pull-request/issues/294) linked, the record showed two changed files in one commit. No CI records were present; that is treated as unknown, not as evidence that the change was untested.

[Share one useful or missing link](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md) · [See the 20 author-run cases](../validation/cross-repository-evidence-suite.md)

## MaintainerKit：先看证据，再谈判断

MaintainerKit 是一个早期维护者分诊项目，采用 MIT 许可证：https://github.com/bingqilin456/maintainerkit

`--evidence-only` 是严格的只读模式：不调用模型，也不执行仓库命令。它只聚焦证据，避免把推断混成事实。

npm 演示需要 Node 20.12 或更高版本：

```bash
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.5 'amannn/action-semantic-pull-request#295' --evidence-only --lang zh
```

在作者对 #295（关联 #294）的个人样本中，记录显示一个提交改动了两个文件。该样本没有 CI 记录；这代表情况未知，并不代表相关改动未经测试。

[反馈一条有用或缺失的链接](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md) · [查看作者自测的 20 个案例](../validation/cross-repository-evidence-suite.md)
