# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

把 GitHub issue 或 pull request 转成一份只读的分诊简报，并附上代码、提交和 CI 链接。CLI 报告只支持中文和英文。该命令绝不会写入仓库、发布评论、更改标签、批准或合并 pull request，也不会运行报告中涉及的代码。

[安装前先看一个真实 PR 的分诊示例（中文 / English）](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/intro.md)

## 一条命令试用

需要 Node.js 20.12+ 和 npm。

请使用 [gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief)。npm 上的 `maintainerkit` 属于另一个项目。

第一条命令是无需密钥的证据检查。它会读取公开 GitHub 数据并打印证据包，不会调用模型。

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

`--registry` 参数会让 `npx` 使用 npm 官方 registry，而不是可能滞后的已配置镜像。

`--evidence-only` 仍会读取 GitHub，因此匿名 GitHub 限额可能阻止实时运行。

第二条命令会生成完整的模型分诊报告。请先同时设置 `GITHUB_TOKEN` 和 `OPENAI_API_KEY`。下方 GitHub Release 命令保留为备选入口。

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

该命令首次运行会从 GitHub 下载公开的 v0.2.6 tarball，并通过 npm 缓存；不需要 checkout 或全局安装。输出经过采样且有边界，并不等同于完整仓库扫描或独立验证。

只需替换引号中的目标，填入完整的 Issue 或 PR URL，例如 `https://github.com/amannn/action-semantic-pull-request/issues/294` 或 `https://github.com/amannn/action-semantic-pull-request/pull/295/files`。末尾的 `/files`、`/commits`、`/checks`、查询字符串和片段均可接受。

如果希望通过 npm 入口生成完整报告，请设置两个环境变量，并在第一条命令中去掉 `--evidence-only`。

### 试过了吗？

- **有帮助：** 请告诉我们哪条证据或哪个报告字段真正帮到了你。
- **没看懂：** 请指出不清楚的命令、字段或文案。
- **没跑通：** 请附上公开目标、实际命令，以及不含密钥的错误输出。

请使用[维护者反馈模板](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)。不要包含访问令牌、私有仓库或其他私有数据。想按步骤完成首次试用并了解数据边界，请查看[维护者试用指南](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md)。

## 示例证据

以下示例来自作者运行的自测。它们展示的是观察到的输出，不代表独立采用、认可或正确性验证。

v0.2.6 会从 issue 正文和评论中验证最多 3 条同仓库完整提交链接，仅作为参考，不代表已确认的修复。

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42)：** 在同一提交 [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482) 上，代码证据数量从 v0.2.4 中的 22 条降至 v0.2.5 中的 7 条。以下是 issue 所引用的三个路径各自的一条固定到提交的链接：[`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css)（文件级）、[`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713) 和 [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385)。两次运行均未记录采集上限。较小的样本不能证明全部七个链接都正确或相关。
- **PR #295：** 这是一条 v0.1.0 的作者观察。[公开记录](https://github.com/amannn/action-semantic-pull-request/pull/295) 将该 PR 与 2 个已更改文件关联，其中包括固定到提交的 [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js)、[`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) 处的一条提交，以及关联的 issue [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294)。摘录记录了 0 条 CI 记录且没有采集上限；这不意味着该 PR 未经测试或必然正确。

查看[完整的 PR #295 摘录](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt)或[公开验证详情](docs/validation/public-cases.md)。如果某个证据链接缺失或没有帮助，请通过仓库自有的[反馈模板](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)报告该链接，且不要包含私有数据。

## 身份验证与限制

`GITHUB_TOKEN` 对于公开的 `--evidence-only` 运行是可选的，但推荐设置。匿名 GitHub API 存取限制为每小时 60 次请求，而且该额度通常由同一 IP 地址后的所有人共用。即使软件包已成功下载，这一限制仍可能阻止实时运行。使用只读 token 可获得已认证限额。

GitHub 的已认证代码搜索端点不能匿名使用。因此，未提供 token 的运行不包含代码搜索覆盖范围，任何由此产生的采集上限都应写入证据包。

在 v0.2.5 中，当 issue 引用在允许范围的文件树中验证过的仓库源文件路径时，代码候选仅限于这些指定的文件，并跳过泛化代码搜索。经过验证的样式表和 Markdown 仍只作为文件级证据，因此路径关键字回退和已认证代码搜索仍会适用。没有经过验证的显式源文件路径时，该回退机制仍然有效。

完整的 AI 报告仍需要同时提供 `GITHUB_TOKEN` 和 `OPENAI_API_KEY`。`--evidence-only` 绝不会调用模型。

## 从源码运行

使用 Node.js 24 运行 TypeScript 源码及其内置 TypeScript 测试。请在仓库根目录运行以下命令。设置这些环境变量，或创建本地 `.env`：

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

位置参数目标为必填项。它可以是 `owner/repo#123`，也可以是完整的 GitHub Issue/PR URL，例如 `https://github.com/octocat/Hello-World/issues/7` 或 `https://github.com/octocat/Hello-World/pull/8`。Pull request URL 可以包含 `/files`、`/commits` 或 `/checks`；末尾斜杠、查询参数和片段均可接受。MaintainerKit 会从 GitHub 自动识别 issue 和 pull request。为保持向后兼容，默认使用中文。使用 `--lang en` 可切换为英文标题、回退文案和模型指令。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### 模型与输出配置

完整报告使用 OpenAI 兼容的 `/chat/completions` 端点。`OPENAI_BASE_URL` 默认为 `https://api.openai.com/v1`，`OPENAI_MODEL` 默认为 `gpt-4o-mini`，`OPENAI_API_KEY` 会作为 bearer 凭据发送。设置这两个可选变量，即可使用兼容的提供商和支持所请求严格 JSON Schema 的模型。

模型必须以符合 MaintainerKit schema 的 JSON 返回报告。无效的响应字段或证据 ID 最多触发一次格式重试。

`--format md|json` 仅控制 CLI 输出格式，默认值为 `md`。Markdown 是供人阅读的分诊简报。JSON 包含同一份报告以及证据包和观察到的合并证据 ID，并为脚本提供稳定的 `formatVersion`。`--out <file>` 会将所选格式写入文件，而不是标准输出。

Pull request 分诊还会记录草稿/已合并状态、base 和 head 分支及 SHA、行数和文件数、带补丁摘录的已更改文件、pull request 提交、引用的同仓库 issue，以及 head 提交上的 CI check-run 和提交状态。已更改文件使用 GitHub 返回的固定 blob URL。因此，已删除文件会指向其较早版本；如果 GitHub 未返回经确认的固定 blob URL，链接会回退到 pull request 的 Files 页面。文件链接并不总会改写为指向 head SHA。

## 帮助与版本

`--help` 和 `--version` 不会读取 `.env`、要求凭据或联系 GitHub。两者均以状态码 0 退出。

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## 可选的持久安装

首次运行命令不会永久安装 MaintainerKit。仅当你希望持续使用 `maintainerkit` 命令时，才安装公开的 v0.2.6 tarball：

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

这会从 release 资产安装打包后的 JavaScript bin，不依赖在 npm registry 上发布包。打包后的运行时支持 Node.js 20.12+。

## 不使用模型检查证据

`--evidence-only` 会采集 GitHub 证据，但绝不会调用 OpenAI 兼容端点。它生成一个可移植的证据包，包含 issue 或 pull request 元数据、讨论评论、每个已采集证据项的链接和摘录，以及任何采集限制。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

Markdown 证据包设计用于粘贴到 Codex 或 ChatGPT 中以获取第二意见。JSON 证据包设计用于检查或工具处理。证据 ID 与完整分诊报告中使用的从零开始的索引一致。`--format` 和 `--evidence-only` 可按任意顺序出现。

报告默认写入标准输出。`--out <file>` 则会将所选 Markdown 或 JSON 格式写入磁盘，并在末尾写入换行符。首次运行 npx 时可能会询问是否安装 tsx。默认模型为 gpt-4o-mini。你需要向模型提供商支付请求费用。不需要托管服务。

使用 `--lang en` 时，MaintainerKit 生成的所有标签、证据注释、错误和采集上限说明均为英文。用户提供的 issue 或 pull request 文本、评论、标签、提交消息和代码仍保留其原始语言。

## 运行测试

源码测试使用 Node.js 24 的内置 TypeScript 支持。打包后的运行时支持 Node.js 20.12+，但这一较旧的下限并不是受支持的源码测试环境。源码和软件包都没有运行时依赖。

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI 会在每次 push 和 pull request 时运行后两条命令。作者运行的 issue 和 pull request 检查见[公开验证用例](docs/validation/public-cases.md)。

## 报告含义

- **类别与上下文完整度：** 对于 issue，是模型对环境、复现步骤、预期行为和实际行为的评估；对于 pull request，是动机、变更摘要、验证证据和风险。这不是报告正确的概率。
- **可能的重复项：** 从最多 50 个其他近期 issue 中选取。这不是对整个 issue 历史的搜索。
- **Pull request：** 使用同一报告 schema 呈现变更上下文完整度、引用的 issue、已更改文件、提交和 head SHA 上的 CI。绿色勾选不能证明变更正确。
- **证据：** 对于 issue，包括按关键字匹配且带固定到提交链接的文件行、来自近期历史的候选提交、issue 时间线或其中引用的已合并 PR，以及链接提交或交叉引用 PR head 上的检查/状态。在允许范围的文件树中明确引用的样式表或 Markdown 文件，在没有选中行匹配时可保留为固定到提交的文件级证据；这种保留不属于泛化代码搜索，且本身不能确立相关性。如果未验证到特定符号匹配，则不会凭空生成行。可选 PR 来源可能缺失，但部分证据仍会保留；采集限制会披露 API 失败。
- **下一步：** 建议的操作和可编辑回复。不会向报告者发送任何内容。

**隐私与限制：** 正常分诊模式下，选定的 issue 或 pull request 文本，以及最多八条时间线评论的摘录、候选标题与摘录、提交消息、检查名称和代码片段，会发送到已配置的模型端点。仅使用你可以与该提供商共享的仓库。`--evidence-only` 会跳过模型请求，但仍会读取 GitHub，并可能将返回的数据写入标准输出或 `--out`；公开运行可在 GitHub 的共享速率限制内匿名进行，而认证运行可使用代码搜索。模型可能会选择无关证据；操作前请检查链接。“未找到”和“None”表示未从采样证据中选中支持项，并非证明其不存在。可选 API 失败会另行注明。
