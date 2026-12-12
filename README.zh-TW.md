# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

把 GitHub 問題單或提取要求轉成一份唯讀的初步分流簡報，並附上程式碼、提交和 CI 連結。CLI 報告只支援中文和英文。這個指令絕不會寫入儲存庫、發布留言、變更標籤、核准或合併提取要求，也不會執行報告中涉及的程式碼。

## 用一個指令試用

需要 Node.js 20.12+ 和 npm。

請使用 [gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief)。npm 上的 `maintainerkit` 屬於另一個專案。

第一個指令是免金鑰的證據檢查。它會讀取公開 GitHub 資料並輸出證據包，不會呼叫模型。

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

`--registry` 參數會讓 `npx` 使用 npm 官方 registry，而不是可能落後的已設定鏡像。

`--evidence-only` 仍會讀取 GitHub，因此匿名 GitHub 限額可能阻止即時執行。

第二個指令會產生完整的模型分流報告。請先同時設定 `GITHUB_TOKEN` 和 `OPENAI_API_KEY`。下方 GitHub Release 指令保留為備選入口。

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

該指令第一次執行會從 GitHub 下載公開的 v0.2.6 tarball，並透過 npm 快取；不需要 checkout 或全域安裝。輸出經過抽樣且有範圍限制，並不等同於完整儲存庫掃描或獨立驗證。

只需替換引號中的目標，填入完整的 Issue 或 PR URL，例如 `https://github.com/amannn/action-semantic-pull-request/issues/294` 或 `https://github.com/amannn/action-semantic-pull-request/pull/295/files`。結尾的 `/files`、`/commits`、`/checks`、查詢字串和片段都可接受。

如果希望透過 npm 入口產生完整報告，請設定兩個環境變數，並在第一個指令中移除 `--evidence-only`。

### 試過了嗎？

- **有幫助：** 請告訴我們哪項證據或哪個報告欄位真正幫上了忙。
- **看不懂：** 請指出不清楚的指令、欄位或文案。
- **沒有跑通：** 請附上公開目標、實際指令，以及不含金鑰的錯誤輸出。

請使用[維護者意見回饋範本](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)。請勿包含存取權杖、私有儲存庫或其他私有資料。若想依步驟完成首次試用並了解資料邊界，請查看[維護者試用指南](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md)。

## 範例證據

下列範例來自作者自行執行的自測。它們顯示的是觀察到的輸出，不代表獨立採用、背書或正確性驗證。

v0.2.6 會從問題單內文和留言中驗證最多 3 條同儲存庫完整提交連結，僅作參考，不代表已確認的修復。

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42)：** 在同一個提交 [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482) 上，程式碼證據數量從 v0.2.4 中的 22 項降至 v0.2.5 中的 7 項。以下是問題單所引用的三個路徑各自的一個固定到提交連結：[`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css)（檔案層級）、[`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713) 和 [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385)。兩次執行均未記錄蒐集上限。較小的樣本不能證明全部七個連結都正確或相關。
- **PR #295：** 這是一項 v0.1.0 的作者觀察。[公開紀錄](https://github.com/amannn/action-semantic-pull-request/pull/295) 將該 PR 與 2 個已變更檔案關聯，其中包括固定到提交的 [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js)、[`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) 的一項提交，以及連結的問題單 [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294)。摘錄記錄了 0 筆 CI 紀錄且沒有蒐集上限；這不代表該 PR 未經測試或必然正確。

查看[完整的 PR #295 摘錄](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt)或[公開驗證詳情](docs/validation/public-cases.md)。如果某個證據連結缺少或沒有幫助，請透過儲存庫提供的[意見回饋範本](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)回報該連結，且不要包含私有資料。

## 身分驗證與限制

`GITHUB_TOKEN` 對於公開的 `--evidence-only` 執行是選用的，但建議設定。匿名 GitHub API 存取限制為每小時 60 次要求，而且該額度通常由同一個 IP 位址後面的所有人共用。即使套件已成功下載，這項限制仍可能阻止即時執行。使用唯讀 token 可取得通過驗證後的限額。

GitHub 的已驗證程式碼搜尋端點不能匿名使用。因此，未提供 token 的執行不含程式碼搜尋涵蓋範圍，任何因此產生的蒐集上限都應寫入證據包。

在 v0.2.5 中，當問題單引用在允許範圍的檔案樹中驗證過的儲存庫來源路徑時，程式碼候選僅限於這些指定的檔案，並略過一般程式碼搜尋。經過驗證的樣式表和 Markdown 仍只作為檔案層級證據，因此路徑關鍵字備援和已驗證程式碼搜尋仍會適用。沒有經過驗證的明確來源路徑時，該備援機制仍然有效。

完整的 AI 報告仍需要同時提供 `GITHUB_TOKEN` 和 `OPENAI_API_KEY`。`--evidence-only` 絕不會呼叫模型。

## 從原始碼執行

使用 Node.js 24 執行 TypeScript 原始碼及其內建 TypeScript 測試。請在儲存庫根目錄執行下列指令。設定這些環境變數，或建立本機 `.env`：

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

位置參數目標為必填。它可以是 `owner/repo#123`，也可以是完整的 GitHub Issue/PR URL，例如 `https://github.com/octocat/Hello-World/issues/7` 或 `https://github.com/octocat/Hello-World/pull/8`。提取要求 URL 可以包含 `/files`、`/commits` 或 `/checks`；結尾斜線、查詢參數和片段都可接受。MaintainerKit 會從 GitHub 自動辨識問題單和提取要求。為維持回溯相容性，預設使用中文。使用 `--lang en` 可切換為英文標題、備援文字和模型指示。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### 模型與輸出設定

完整報告使用 OpenAI 相容的 `/chat/completions` 端點。`OPENAI_BASE_URL` 預設為 `https://api.openai.com/v1`，`OPENAI_MODEL` 預設為 `gpt-4o-mini`，`OPENAI_API_KEY` 會作為 bearer 憑證傳送。設定這兩個選用變數，即可使用相容的供應商和支援所請求嚴格 JSON Schema 的模型。

模型必須以符合 MaintainerKit schema 的 JSON 傳回報告。無效的回應欄位或證據 ID 最多會觸發一次格式重試。

`--format md|json` 僅控制 CLI 輸出格式，預設值為 `md`。Markdown 是供人閱讀的初步分流簡報。JSON 包含同一份報告以及證據包和觀察到的合併證據 ID，並為指令碼提供穩定的 `formatVersion`。`--out <file>` 會將所選格式寫入檔案，而不是標準輸出。

提取要求分流還會記錄草稿/已合併狀態、base 和 head 分支及 SHA、行數和檔案數、附有修補片段的已變更檔案、提取要求提交、引用的同儲存庫問題單，以及 head 提交上的 CI check-run 和提交狀態。已變更檔案使用 GitHub 傳回的固定 blob URL。因此，已刪除檔案會指向其較早版本；如果 GitHub 未傳回經確認的固定 blob URL，連結會退回提取要求的 Files 頁面。檔案連結並不總是會改寫成指向 head SHA。

## 說明與版本

`--help` 和 `--version` 不會讀取 `.env`、要求憑證或連絡 GitHub。兩者均以狀態碼 0 結束。

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## 選用的常駐安裝

第一次執行的指令不會永久安裝 MaintainerKit。僅當你希望持續使用 `maintainerkit` 指令時，才安裝公開的 v0.2.6 tarball：

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

這會從 release 資產安裝封裝後的 JavaScript bin，不依賴在 npm registry 上發布套件。封裝後的執行階段支援 Node.js 20.12+。

## 不使用模型檢查證據

`--evidence-only` 會蒐集 GitHub 證據，但絕不會呼叫 OpenAI 相容端點。它會產生可攜式證據包，包含問題單或提取要求中繼資料、討論留言、每個已蒐集證據項目的連結和摘錄，以及任何蒐集限制。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

Markdown 證據包設計用於貼到 Codex 或 ChatGPT 中取得第二意見。JSON 證據包設計用於檢查或工具處理。證據 ID 與完整分流報告中使用的從零開始索引一致。`--format` 和 `--evidence-only` 可以任何順序出現。

報告預設寫入標準輸出。`--out <file>` 則會將所選 Markdown 或 JSON 格式寫入磁碟，並在結尾寫入換行字元。第一次執行 npx 時可能會詢問是否安裝 tsx。預設模型為 gpt-4o-mini。你需要向模型供應商支付要求費用。不需要託管服務。

使用 `--lang en` 時，MaintainerKit 產生的所有標籤、證據註解、錯誤和蒐集上限說明均為英文。使用者提供的問題單或提取要求文字、留言、標籤、提交訊息和程式碼仍保留其原始語言。

## 執行測試

原始碼測試使用 Node.js 24 的內建 TypeScript 支援。封裝後的執行階段支援 Node.js 20.12+，但這個較舊的下限並不是受支援的原始碼測試環境。原始碼和套件都沒有執行階段相依性。

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI 會在每次推送和提取要求時執行最後兩個指令。作者執行的問題單和提取要求檢查請見[公開驗證案例](docs/validation/public-cases.md)。

## 報告代表什麼

- **類別與上下文完整度：** 對於問題單，是模型對環境、重現步驟、預期行為和實際行為的評估；對於提取要求，是動機、變更摘要、驗證證據和風險。這不是報告正確的機率。
- **可能的重複項目：** 從最多 50 個其他近期問題單中選取。這不是對整個問題單歷史的搜尋。
- **提取要求：** 使用相同報告 schema 呈現變更上下文完整度、引用的問題單、已變更檔案、提交和 head SHA 上的 CI。綠色勾選不能證明變更正確。
- **證據：** 對於問題單，包括依關鍵字比對且附有固定到提交連結的檔案行、來自近期歷史的候選提交、問題單時間軸或其中引用的已合併 PR，以及連結提交或交叉引用 PR head 上的檢查/狀態。在允許範圍的檔案樹中明確引用的樣式表或 Markdown 檔案，在沒有選取到相符行時可保留為固定到提交的檔案層級證據；這種保留不屬於一般程式碼搜尋，且本身不能確立相關性。如果未驗證到特定符號比對，就不會憑空產生行。選用 PR 來源可能缺少，但部分證據仍會保留；蒐集限制會揭露 API 失敗。
- **下一步：** 建議的動作和可編輯回覆。不會向回報者傳送任何內容。

**隱私與限制：** 正常分流模式下，選取的問題單或提取要求文字，以及最多八則時間軸留言的摘錄、候選標題與摘錄、提交訊息、檢查名稱和程式碼片段，會傳送到已設定的模型端點。僅使用你可以與該供應商分享的儲存庫。`--evidence-only` 會略過模型要求，但仍會讀取 GitHub，並可能將傳回的資料寫入標準輸出或 `--out`；公開執行可在 GitHub 的共用速率限制內匿名進行，而通過驗證的執行可使用程式碼搜尋。模型可能會選擇無關證據；採取行動前請檢查連結。「找不到」和「None」表示未從取樣證據中選取支持項目，並非證明其不存在。選用 API 失敗會另行註明。
