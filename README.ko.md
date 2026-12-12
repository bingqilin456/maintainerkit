# MaintainerKit

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

GitHub issue 또는 pull request를 코드, 커밋, CI 링크가 포함된 읽기 전용 트리아지 브리프로 변환합니다. 출력은 중국어와 영어로 제공됩니다. 이 명령은 리포지토리에 쓰거나, 댓글을 게시하거나, 레이블을 변경하거나, pull request를 승인 또는 병합하거나, 보고 대상 코드를 실행하지 않습니다.

## 명령 하나로 사용해 보기

Node.js 20.12+와 npm이 필요합니다.

[gh-triage-brief](https://www.npmjs.com/package/gh-triage-brief)를 사용하세요. npm의 `maintainerkit`은 다른 프로젝트입니다.

첫 번째 명령은 자격 증명 없이 증거를 확인하는 경로입니다. 공개 GitHub 데이터를 읽고 증거 패킷을 출력하며 모델은 호출하지 않습니다.

```sh
npx --yes --registry=https://registry.npmjs.org/ gh-triage-brief@0.2.6 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
```

`--registry` 옵션을 사용하면 `npx`가 지연될 수 있는 구성된 미러 대신 npm 공식 레지스트리를 사용합니다.

`--evidence-only`도 GitHub를 읽으므로 익명 GitHub 제한으로 실제 실행이 차단될 수 있습니다.

두 번째 명령은 완전한 모델 트리아지 보고서를 생성합니다. 먼저 `GITHUB_TOKEN`과 `OPENAI_API_KEY`를 모두 설정하세요. 아래 GitHub Release 명령은 대체 진입점으로 유지합니다.

```sh
npm exec --yes --package=https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz -- maintainerkit 'amannn/action-semantic-pull-request#295' --lang en
```

이 명령의 첫 실행 시 GitHub에서 공개 v0.2.6 tarball을 다운로드하고 npm으로 캐시합니다. 체크아웃이나 전역 설치가 필요하지 않습니다. 출력은 샘플링되고 범위가 제한되며, 전체 리포지토리 스캔이나 독립적인 검증이 아닙니다.

따옴표로 묶인 대상만 전체 Issue 또는 PR URL로 바꾸세요. 예를 들어 `https://github.com/amannn/action-semantic-pull-request/issues/294` 또는 `https://github.com/amannn/action-semantic-pull-request/pull/295/files`와 같습니다. 끝에 붙는 `/files`, `/commits`, `/checks`, 쿼리 문자열, 프래그먼트도 사용할 수 있습니다.

npm 진입점으로 전체 보고서를 생성하려면 두 환경 변수를 설정하고 첫 번째 명령에서 `--evidence-only`를 제거하세요.

### 사용해 보셨나요?

- **도움이 되었습니다:** 어떤 증거 또는 보고서 필드가 유용했는지 알려 주세요.
- **이해하기 어려웠습니다:** 불명확했던 명령, 필드 또는 문구를 알려 주세요.
- **실행하지 못했습니다:** 공개 대상, 실행한 명령, 비밀 정보가 없는 오류 출력을 포함해 주세요.

[메인테이너 피드백 템플릿](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)을 사용하세요. 액세스 토큰, 비공개 리포지토리 또는 기타 비공개 데이터를 포함하지 마세요. 안내에 따른 첫 시도와 데이터 경계는 [메인테이너 파일럿 안내](https://github.com/bingqilin456/maintainerkit/blob/main/docs/adoption/maintainer-pilot.md)를 참고하세요.

## 샘플 증거

아래 예시는 작성자가 실행한 자체 테스트에서 가져온 것입니다. 관측된 출력을 보여 주는 것이며, 독립적인 채택, 보증 또는 정확성 검증을 의미하지 않습니다.

v0.2.6은 issue 본문과 댓글의 동일 리포지토리 전체 커밋 링크를 최대 3개까지 참고 자료로 검증하며, 확인된 수정 사항으로 해석하지 않습니다.

- **[DebateForge #42](https://github.com/bingqilin456/DebateForge/issues/42):** 동일한 커밋 [`ebf4aa0`](https://github.com/bingqilin456/DebateForge/commit/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482)에서 코드 증거 개수가 v0.2.4의 22개에서 v0.2.5의 7개로 줄었습니다. 다음은 issue에서 인용된 세 경로 각각에서 선택된 커밋 고정 링크 하나씩입니다. [`theme.css`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/styles/theme.css)(파일 수준), [`DojoView.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/views/DojoView.vue#L713), [`App.vue`](https://github.com/bingqilin456/DebateForge/blob/ebf4aa0566726c1f7cd0d8e4b8f0186bace20482/frontend/src/App.vue#L385). 두 실행 모두 수집 한도를 기록하지 않았습니다. 이 작은 샘플은 일곱 링크가 모두 정확하거나 관련이 있다는 증거가 아닙니다.
- **PR #295:** 이는 v0.1.0의 작성자 관측입니다. [공개 기록](https://github.com/amannn/action-semantic-pull-request/pull/295)에 따르면 이 PR은 2개의 변경 파일과 연결되어 있으며, 여기에는 고정된 [`src/parseConfig.js`](https://github.com/amannn/action-semantic-pull-request/blob/1337dc5030fa93125957053c3bddd98be5056de3/src/parseConfig.js), [`1337dc5`](https://github.com/amannn/action-semantic-pull-request/commit/1337dc5030fa93125957053c3bddd98be5056de3)의 커밋 1개, 연결된 issue [`#294`](https://github.com/amannn/action-semantic-pull-request/issues/294)가 포함됩니다. 발췌에는 CI 기록이 0개로 기록되었고 수집 한도는 없었습니다. 이는 PR이 테스트되지 않았거나 올바르지 않았다는 뜻이 아닙니다.

[PR #295 전체 발췌](docs/validation/public-cases.md#credential-free-pr-295-evidence-excerpt) 또는 [공개 검증 세부 정보](docs/validation/public-cases.md)를 확인하세요. 증거 링크가 누락되었거나 도움이 되지 않는다면 비공개 데이터 없이 리포지토리 소유의 [피드백 템플릿](https://github.com/bingqilin456/maintainerkit/issues/new?template=maintainer-feedback.md)을 통해 해당 링크를 신고하세요.

## 인증 및 제한

`GITHUB_TOKEN`은 공개 `--evidence-only` 실행에서 선택 사항이지만 권장됩니다. 익명 GitHub API 액세스는 시간당 60회 요청으로 제한되며, 이 허용량은 보통 동일한 IP 주소 뒤에 있는 모든 사람이 공유합니다. 이 제한 때문에 패키지 다운로드에 성공해도 실제 실행이 차단될 수 있습니다. 인증된 한도를 사용하려면 읽기 전용 토큰을 사용하세요.

GitHub의 인증된 코드 검색 엔드포인트는 익명으로 사용할 수 없습니다. 따라서 토큰 없이 실행하면 코드 검색 범위가 없으며, 그에 따른 수집 한도는 증거 패킷에 포함되어야 합니다.

v0.2.5에서는 issue가 허용된 트리에서 검증된 리포지토리 소스 경로를 인용하면 코드 후보가 해당 지정 파일로 제한되고 일반 코드 검색은 건너뜁니다. 검증된 스타일시트와 Markdown은 파일 전용 증거로 유지되므로 경로 키워드 폴백과 인증된 코드 검색이 계속 적용됩니다. 검증된 명시적 소스 경로가 없어도 이 폴백은 유지됩니다.

전체 AI 보고서에는 여전히 `GITHUB_TOKEN`과 `OPENAI_API_KEY`가 모두 필요합니다. `--evidence-only`는 모델을 호출하지 않습니다.

## 소스에서 실행

TypeScript 소스와 내장 TypeScript 테스트에는 Node.js 24를 사용하세요. 명령은 리포지토리 루트에서 실행하세요. 다음 환경 변수를 설정하거나 로컬 `.env`를 만드세요.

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

위치 인수 대상은 필수입니다. `owner/repo#123` 형식이거나 `https://github.com/octocat/Hello-World/issues/7` 또는 `https://github.com/octocat/Hello-World/pull/8` 같은 전체 GitHub Issue/PR URL일 수 있습니다. Pull request URL에는 `/files`, `/commits`, `/checks`가 포함될 수 있으며 끝의 슬래시, 쿼리 매개변수, 프래그먼트도 사용할 수 있습니다. MaintainerKit은 GitHub에서 issue와 pull request를 자동으로 감지합니다. 이전 버전과의 호환성을 위해 중국어가 기본값입니다. 영어 제목, 폴백, 모델 지침에는 `--lang en`을 사용하세요.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --lang en
npx tsx triage.ts 'octocat/Hello-World#7' --format json
npx tsx triage.ts 'octocat/Hello-World#7' --out report.md
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --format json --out report.json
npx tsx triage.ts 'octocat/Hello-World#8'
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --lang en
npx tsx triage.ts 'https://github.com/octocat/Hello-World/pull/8/files' --evidence-only
```

### 모델 및 출력 구성

전체 보고서는 OpenAI 호환 `/chat/completions` 엔드포인트를 사용합니다. `OPENAI_BASE_URL`의 기본값은 `https://api.openai.com/v1`, `OPENAI_MODEL`의 기본값은 `gpt-4o-mini`이며, `OPENAI_API_KEY`는 bearer 자격 증명으로 전송됩니다. 호환 공급자와 요청된 엄격한 JSON Schema를 지원하는 모델을 사용하려면 두 선택적 변수를 설정하세요.

모델은 MaintainerKit의 스키마와 일치하는 JSON으로 보고서를 반환해야 합니다. 유효하지 않은 응답 필드나 증거 ID가 있으면 형식 재시도가 최대 한 번만 실행됩니다.

`--format md|json`은 CLI 출력 형식만 제어하며 기본값은 `md`입니다. Markdown은 사람이 읽기 쉬운 트리아지 브리프입니다. JSON에는 동일한 보고서와 함께 증거 번들 및 관측된 병합 증거 ID가 포함되며, 스크립트용으로 안정적인 `formatVersion`이 제공됩니다. `--out <file>`은 선택한 형식을 표준 출력 대신 파일에 기록합니다.

Pull request 트리아지에서는 초안/병합 상태, 베이스 및 헤드 브랜치와 SHA, 줄 및 파일 수, 패치 발췌가 포함된 변경 파일, pull request 커밋, 참조된 동일 리포지토리 issue, 헤드 커밋의 CI 검사 실행 및 커밋 상태도 기록됩니다. 변경 파일에는 GitHub가 반환한 고정 blob URL이 사용됩니다. 따라서 삭제된 파일은 이전 버전을 가리킵니다. GitHub가 검증된 고정 blob URL을 반환하지 않으면 링크는 pull request의 Files 페이지로 대체됩니다. 파일 링크가 항상 헤드 SHA로 다시 작성되는 것은 아닙니다.

## 도움말 및 버전

`--help`와 `--version`은 `.env`를 읽지 않고, 자격 증명을 요구하지 않으며, GitHub에 연결하지도 않습니다. 둘 다 상태 0으로 종료됩니다.

```sh
npx tsx triage.ts --help
npx tsx triage.ts -h
npx tsx triage.ts --version
npx tsx triage.ts -v
```

## 선택적 영구 설치

첫 실행 명령은 MaintainerKit을 영구적으로 설치하지 않습니다. 지속적으로 `maintainerkit` 명령을 사용하려는 경우에만 공개 v0.2.6 tarball을 설치하세요.

```sh
npm install --global https://github.com/bingqilin456/maintainerkit/releases/download/v0.2.6/maintainerkit-0.2.6.tgz
maintainerkit --help
maintainerkit --version
```

이 명령은 릴리스 자산에 포함된 패키지된 JavaScript bin을 설치하며 npm 레지스트리 게시에 의존하지 않습니다. 패키지된 런타임은 Node.js 20.12+를 지원합니다.

## 모델 없이 증거 확인

`--evidence-only`는 GitHub 증거를 수집하지만 OpenAI 호환 엔드포인트를 호출하지 않습니다. issue 또는 pull request 메타데이터, 토론 댓글, 수집된 모든 증거 항목의 링크 및 발췌, 수집 한도를 포함하는 이식 가능한 패킷을 생성합니다.

```sh
npx tsx triage.ts 'octocat/Hello-World#7' --evidence-only
npx tsx triage.ts 'octocat/Hello-World#7' --lang en --evidence-only --format json
npx tsx triage.ts 'https://github.com/octocat/Hello-World/issues/7' --evidence-only
```

Markdown 패킷은 두 번째 의견을 위해 Codex 또는 ChatGPT에 붙여 넣도록 설계되었습니다. JSON 패킷은 검사 또는 도구 사용을 위해 설계되었습니다. 증거 ID는 전체 트리아지 보고서에서 사용되는 0부터 시작하는 인덱스와 일치합니다. `--format`과 `--evidence-only`는 순서에 관계없이 지정할 수 있습니다.

보고서는 기본적으로 표준 출력으로 전송됩니다. `--out <file>`은 대신 선택한 Markdown 또는 JSON 형식을 끝의 줄바꿈까지 포함하여 디스크에 기록합니다. npx를 처음 실행할 때 tsx 설치를 요청할 수 있습니다. 기본 모델은 gpt-4o-mini입니다. 요청에 대해 모델 공급자에게 비용을 지불합니다. 호스팅 서비스는 필요하지 않습니다.

`--lang en`을 사용하면 MaintainerKit이 생성하는 모든 레이블, 증거 주석, 오류, 수집 한도 참고 사항이 영어가 됩니다. 사용자가 제공한 issue 또는 pull request 텍스트, 댓글, 레이블, 커밋 메시지, 코드는 원래 언어로 유지됩니다.

## 테스트 실행

소스 테스트는 내장 TypeScript 지원을 위해 Node.js 24를 사용합니다. 패키지된 런타임은 Node.js 20.12+를 지원하지만, 이 더 낮은 하한은 지원되는 소스 테스트 환경이 아닙니다. 소스와 패키지 모두 런타임 종속성이 없습니다.

```sh
npm test
node --check triage.ts
node --test triage.test.ts
```

CI는 모든 푸시와 pull request에서 마지막 두 명령을 실행합니다. 작성자가 실행한 issue 및 pull request 검사는 [공개 검증 사례](docs/validation/public-cases.md)를 참조하세요.

## 보고서의 의미

- **범주 및 컨텍스트 완전성:** issue의 경우 환경, 단계, 예상 동작, 관측된 동작에 대한 모델 평가입니다. pull request의 경우 동기, 변경 요약, 검증 증거, 위험입니다. 보고서가 정확할 확률이 아닙니다.
- **잠재적 중복:** 최근 다른 issue 중 최대 50개에서 선택됩니다. 전체 issue 이력 검색이 아닙니다.
- **Pull requests:** 동일한 보고서 스키마를 사용하여 변경 컨텍스트 완전성, 참조된 issue, 변경 파일, 커밋, 헤드 SHA의 CI를 다룹니다. 녹색 검사는 변경이 정확하다는 증거가 아닙니다.
- **증거:** issue의 경우 키워드와 일치하는 파일 줄 및 커밋 고정 링크, 최근 이력에서 나온 후보 커밋, issue 타임라인, 거기서 참조된 병합된 PR, 연결된 커밋 또는 상호 참조된 PR 헤드의 검사/상태입니다. 허용된 트리에서 명시적으로 인용된 스타일시트 또는 Markdown 파일은 줄 일치가 선택되지 않았을 때 커밋 고정 파일 증거로 유지될 수 있습니다. 이 유지는 일반 코드 검색이 아니며 그 자체로 관련성을 확립하지도 않습니다. 특정 심볼 일치가 검증되지 않으면 줄을 만들어 내지 않습니다. 부분 증거가 남아 있어도 선택적 PR 소스가 누락될 수 있으며, 수집 한도는 API 실패를 공개합니다.
- **다음 단계:** 제안된 작업과 편집 가능한 답장입니다. 보고자에게는 아무것도 전송되지 않습니다.

**개인정보 및 제한:** 일반 트리아지 모드에서는 선택된 issue 또는 pull request 텍스트, 최대 8개의 타임라인 댓글 발췌, 후보 제목 및 발췌, 커밋 메시지, 검사 이름, 코드 조각이 구성된 모델 엔드포인트로 전송됩니다. 해당 공급자와 공유해도 되는 리포지토리만 사용하세요. `--evidence-only`는 모델 요청을 건너뛰지만 여전히 GitHub를 읽으며 반환된 데이터를 stdout 또는 `--out`에 쓸 수 있습니다. 공개 실행은 GitHub의 공유 속도 제한 내에서 익명으로 작동할 수 있으며, 인증된 실행은 코드 검색을 사용할 수 있습니다. 모델이 관련 없는 증거를 선택할 수 있으므로 조치하기 전에 링크를 확인하세요. “찾을 수 없음”과 “None”은 샘플링된 증거에서 뒷받침 항목이 선택되지 않았다는 뜻이며, 부재의 증거가 아닙니다. 선택적 API 실패는 별도로 기록됩니다.
