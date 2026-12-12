# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

GitHub の issue または pull request を、コード、コミット、CI へのリンクを含む読み取り専用のトリアージ概要に変換します。出力は中国語と英語で利用できます。このコマンドは、リポジトリへの書き込み、コメントの投稿、ラベルの変更、pull request の承認またはマージ、報告対象コードの実行を一切行いません。

## 1 つのコマンドで試す

Node.js 20.12+ と npm が必要です。

[gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief) を使用してください。npm の `maintainerkit` は別のプロジェクトです。

最初のコマンドは、認証情報を必要としないエビデンス確認です。公開 GitHub データを読み取り、エビデンスパケットを出力しますが、モデルは呼び出しません。

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

`--registry` オプションにより、`npx` は設定済みの古い可能性があるミラーではなく、npm の公式レジストリを使用します。

`--evidence-only` も GitHub を読み取るため、匿名 GitHub の制限によってライブ実行が妨げられる場合があります。

2 つ目のコマンドは、完全なモデルトリアージレポートを生成します。先に `GITHUB_TOKEN` と `OPENAI_API_KEY` の両方を設定してください。以下の GitHub Release コマンドは代替の入口として残します。

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

このコマンドの初回実行時は GitHub から公開 v0.2.6 tarball をダウンロードし、npm でキャッシュします。チェックアウトやグローバルインストールは不要です。出力はサンプリングされ、範囲が限定されており、リポジトリ全体のスキャンや独立した検証ではありません。

引用符で囲まれたターゲットだけを、完全な Issue または PR の URL に置き換えてください。たとえば `https://github.com/amannn/action-semantic-pull-request/issues/294` や `https://github.com/amannn/action-semantic-pull-request/pull/295/files` です。末尾の `/files`、`/commits`、`/checks`、クエリ文字列、フラグメントも使用できます。

完全なレポートを npm の入口で生成するには、2 つの環境変数を設定し、最初のコマンドから `--evidence-only` を外してください。

### 試しましたか？

- **役に立った:** どのエビデンスまたはレポート項目が役立ったか教えてください。
- **分かりにくかった:** 不明だったコマンド、項目、または表現を指摘してください。
- **実行できなかった:** 公開対象、実行したコマンド、秘密情報を含まないエラー出力を添えてください。

[メンテナーフィードバックテンプレート](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)を使用してください。アクセストークン、非公開リポジトリ、その他の非公開データを含めないでください。案内付きの初回試用とデータ境界については、[メンテナー向け試用ガイド](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md)を参照してください。

## サンプルエビデンス

以下の例は、作者が実行したセルフテストによるものです。観測された出力を示しており、独立した採用、推奨、正確性の検証を意味するものではありません。

v0.2.6 は、issue 本文とコメント内の同一リポジトリの完全なコミットリンクを最大 3 件、修正済みの証拠ではなく参考情報として検証します。

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42):** 同じコミット [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482) では、コードエビデンスの件数が v0.2.4 の 22 件から v0.2.5 の 7 件に減少しました。以下は、issue で引用された 3 つのパスのそれぞれから選ばれた、コミットに固定されたリンク 1 件ずつです。[`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css)（ファイル単位）、[`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713)、[`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385)。どちらの実行でも収集制限は記録されていません。この小さいサンプルは、7 件のリンクすべてが正確または関連していることの証明ではありません。
- **PR #295:** これは v0.1.0 の作者による観測です。[公開記録](https://github.com/amannn/action-semantic-pull-request/pull/295)では、この PR は 2 つの変更ファイルと関連付けられており、その中には固定された [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js)、[`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3) の 1 コミット、リンクされた issue [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294) が含まれます。抜粋には 0 件の CI 記録が記録され、収集制限もありませんでした。これは、PR が未テストまたは正確でなかったことを意味しません。

[PR #295 の完全な抜粋](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt)または[公開検証の詳細](docs/validation/public-cases.md)を確認してください。エビデンスリンクが欠けている、または役に立たない場合は、非公開データを含めずに、そのリンクをリポジトリ所有の[フィードバックテンプレート](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)から報告してください。

## 認証と制限

`GITHUB_TOKEN` は公開の `--evidence-only` 実行では任意ですが、推奨されます。匿名の GitHub API アクセスは 1 時間あたり 60 リクエストに制限され、その枠は通常、同じ IP アドレスの背後にいる全員で共有されます。この制限により、パッケージのダウンロードに成功してもライブ実行が妨げられる場合があります。認証済みの制限を利用するには、読み取り専用トークンを使用してください。

GitHub の認証済みコード検索エンドポイントは匿名では使用できません。そのため、トークンなしの実行ではコード検索の対象範囲がなく、その結果生じる収集制限はエビデンスパケットに含める必要があります。

v0.2.5 では、issue が許可されたツリー内で検証済みのリポジトリソースパスを引用している場合、コード候補はそれらの指定ファイルに限定され、汎用コード検索はスキップされます。検証済みのスタイルシートと Markdown はファイル単位のエビデンスだけにとどまるため、パスキーワードによるフォールバックと認証済みコード検索は引き続き適用されます。検証済みの明示的なソースパスがない場合も、このフォールバックが残ります。

完全な AI レポートには、`GITHUB_TOKEN` と `OPENAI_API_KEY` の両方が引き続き必要です。`--evidence-only` はモデルを呼び出しません。

## ソースから実行する

TypeScript ソースとその組み込み TypeScript テストには Node.js 24 を使用してください。コマンドはリポジトリのルートから実行します。以下の環境変数を設定するか、ローカルの `.env` を作成してください。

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

位置引数のターゲットは必須です。`owner/repo#123` のような形式、または `https://github.com/octocat/Hello-World/issues/7` や `https://github.com/octocat/Hello-World/pull/8` のような完全な GitHub Issue/PR URL を使用できます。Pull request URL には `/files`、`/commits`、`/checks` を含められます。末尾のスラッシュ、クエリパラメーター、フラグメントも使用できます。MaintainerKit は GitHub から issue と pull request を自動的に判別します。後方互換性のため、中国語が既定です。英語の見出し、フォールバック、モデルへの指示には `--lang en` を使用してください。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### モデルと出力の設定

完全なレポートは、OpenAI 互換の `/chat/completions` エンドポイントを使用します。`OPENAI_BASE_URL` の既定値は `https://api.openai.com/v1`、`OPENAI_MODEL` の既定値は `gpt-4o-mini` で、`OPENAI_API_KEY` はベアラー資格情報として送信されます。互換プロバイダーと、要求される厳密な JSON Schema をサポートするモデルを使用するには、2 つの任意の変数を設定してください。

モデルは、MaintainerKit のスキーマに一致する JSON としてレポートを返す必要があります。無効なレスポンスフィールドまたはエビデンス ID が含まれている場合は、最大 1 回だけ形式の再試行が行われます。

`--format md|json` は CLI の出力形式だけを制御し、既定値は `md` です。Markdown は人が読むためのトリアージ概要です。JSON には同じレポートに加えて、エビデンスバンドルと観測されたマージエビデンス ID が含まれ、スクリプト向けの安定した `formatVersion` が付きます。`--out <file>` は、選択した形式を標準出力ではなくファイルに書き込みます。

Pull request のトリアージでは、ドラフト/マージ済みの状態、ベースブランチとヘッドブランチおよび SHA、行数とファイル数、パッチ抜粋付きの変更ファイル、pull request のコミット、参照された同一リポジトリ内の issue、ヘッドコミット上の CI チェック実行とコミットステータスも記録されます。変更ファイルには、GitHub が返した固定 blob URL が使用されます。そのため、削除されたファイルは以前のバージョンを指します。GitHub が検証済みの固定 blob URL を返さない場合、リンクは pull request の Files ページにフォールバックします。ファイルリンクが常にヘッド SHA に書き換えられるとは限りません。

## ヘルプとバージョン

`--help` と `--version` は `.env` を読み取らず、資格情報も要求せず、GitHub にも接続しません。どちらもステータス 0 で終了します。

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## 任意の永続インストール

初回実行コマンドでは、MaintainerKit は恒久的にインストールされません。継続的に `maintainerkit` コマンドを使用したい場合にだけ、公開 v0.2.6 tarball をインストールしてください。

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

これにより、リリースアセットに含まれるパッケージ済み JavaScript の bin がインストールされ、npm レジストリへの公開には依存しません。パッケージ済みランタイムは Node.js 20.12+ をサポートします。

## モデルなしでエビデンスを確認する

`--evidence-only` は GitHub のエビデンスを収集しますが、OpenAI 互換エンドポイントを呼び出しません。issue または pull request のメタデータ、議論コメント、収集したすべてのエビデンス項目へのリンクと抜粋、および収集制限を含むポータブルなパケットを生成します。

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

Markdown パケットは、セカンドオピニオンのために Codex または ChatGPT に貼り付ける用途向けに設計されています。JSON パケットは、確認またはツールでの利用向けに設計されています。エビデンス ID は、完全なトリアージレポートで使用される 0 始まりのインデックスと一致します。`--format` と `--evidence-only` は任意の順序で指定できます。

レポートは既定で標準出力に送られます。代わりに `--out <file>` を指定すると、選択した Markdown または JSON 形式が末尾の改行を含めてディスクに書き込まれます。npx の初回実行時に tsx のインストールを求められる場合があります。既定のモデルは gpt-4o-mini です。リクエストに対してモデルプロバイダーへ料金を支払います。ホスト型サービスは不要です。

`--lang en` では、MaintainerKit が生成するすべてのラベル、エビデンス注記、エラー、収集制限の注記が英語になります。ユーザーが提供した issue または pull request のテキスト、コメント、ラベル、コミットメッセージ、コードは元の言語のまま残ります。

## テストを実行する

ソーステストでは、組み込み TypeScript サポートのために Node.js 24 を使用します。パッケージ済みランタイムは Node.js 20.12+ をサポートしますが、その古い下限はサポート対象のソーステスト環境ではありません。ソースにもパッケージにもランタイム依存関係はありません。

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI は、プッシュと pull request のたびに最後の 2 つのコマンドを実行します。作者が実行した issue と pull request のチェックについては、[公開検証ケース](docs/validation/public-cases.md)を参照してください。

## レポートの意味

- **カテゴリとコンテキストの完全性:** issue の場合は、環境、手順、期待される動作、観測された動作に対するモデルの評価です。pull request の場合は、動機、変更の概要、検証エビデンス、リスクです。これは、レポートが正確である確率ではありません。
- **重複の可能性:** 最近の他の issue のうち最大 50 件から選択されます。issue 履歴全体の検索ではありません。
- **Pull requests:** 同じレポートスキーマを使用して、変更コンテキストの完全性、参照された issue、変更ファイル、コミット、ヘッド SHA 上の CI を扱います。グリーンのチェックは変更が正確であることの証明ではありません。
- **エビデンス:** issue の場合は、キーワードに一致したファイル行とコミット固定リンク、最近の履歴から得た候補コミット、issue タイムライン、そこで参照されたマージ済み PR、リンクされたコミットまたは相互参照された PR ヘッド上のチェック/ステータスです。許可されたツリー内で明示的に引用されたスタイルシートまたは Markdown ファイルは、行の一致が選択されなかった場合に、コミット固定のファイルエビデンスとして保持できます。この保持は汎用コード検索ではなく、それ自体で関連性を確立するものでもありません。特定のシンボル一致が検証されない場合、行は捏造されません。部分的なエビデンスが残っていても、任意の PR ソースが欠けている場合があります。収集制限は API の失敗を開示します。
- **次のステップ:** 推奨されるアクションと編集可能な返信です。報告者には何も送信されません。

**プライバシーと制限:** 通常のトリアージモードでは、選択された issue または pull request のテキスト、最大 8 件のタイムラインコメントからの抜粋、候補のタイトルと抜粋、コミットメッセージ、チェック名、コードスニペットが、設定されたモデルエンドポイントに送信されます。そのプロバイダーと共有してよいリポジトリだけを使用してください。`--evidence-only` はモデルへのリクエストをスキップしますが、GitHub の読み取りは引き続き行い、返されたデータを stdout または `--out` に書き込む場合があります。公開実行は GitHub の共有レート制限内で匿名でも動作する場合がありますが、認証済み実行ではコード検索を使用できます。モデルが無関係なエビデンスを選択する場合があります。実行する前にリンクを確認してください。「見つかりません」と「None」は、サンプリングされたエビデンスから裏付けとなる項目が選択されなかったことを意味し、存在しないことの証明ではありません。任意の API の失敗は別途記録されます。
