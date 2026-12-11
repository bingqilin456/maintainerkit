import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  HELP_TEXT,
  TRIAGE_VERSION,
  buildEvidenceBundle,
  buildPromptInstructions,
  buildRetryFeedback,
  parseCliArgs,
  parseCliCommand,
  pullFileEvidenceUrl,
  renderEvidenceBundle,
  renderReport,
  renderTriageOutput,
  sameRepoIssueIds,
  sameRepoPullIds,
  validateCredentials,
  validateReport,
  verifiedIssueEvidence,
  type Evidence,
} from "./triage.ts";

test("CLI parsing keeps the positional argument backward compatible", () => {
  assert.deepEqual(parseCliArgs(["octocat/Hello-World#7"]), {
    repo: "octocat/Hello-World",
    issue: "7",
    lang: "zh",
    format: "md",
    evidenceOnly: false,
  });
});

test("CLI parsing accepts language, format, evidence, and output flags in any order", () => {
  assert.deepEqual(
    parseCliArgs([
      "--out",
      "reports/issue-7.md",
      "octocat/Hello-World#7",
      "--evidence-only",
      "--format",
      "json",
      "--lang",
      "en",
    ]),
    {
      repo: "octocat/Hello-World",
      issue: "7",
      lang: "en",
      format: "json",
      evidenceOnly: true,
      out: "reports/issue-7.md",
    },
  );
});

test("CLI parsing rejects invalid flags, combinations, and positionals", () => {
  const invalid = [
    [],
    ["octocat/Hello-World#7", "extra"],
    ["octocat/Hello-World#7", "--unknown"],
    ["octocat/Hello-World#0"],
    ["--lang", "fr", "octocat/Hello-World#7"],
    ["--lang"],
    ["--format"],
    ["--format", "yaml", "octocat/Hello-World#7"],
    ["--format", "md", "--format", "json", "octocat/Hello-World#7"],
    ["--evidence-only", "--evidence-only", "octocat/Hello-World#7"],
    ["--out"],
    ["--out", "--lang", "en", "octocat/Hello-World#7"],
    ["--lang", "en", "--lang", "zh", "octocat/Hello-World#7"],
    ["--out", "one.md", "--out", "two.md", "octocat/Hello-World#7"],
  ];

  for (const args of invalid)
    assert.throws(() => parseCliArgs(args), { name: "Error" });
});

test("CLI parsing localizes errors when English is requested", () => {
  assert.throws(
    () =>
      parseCliArgs([
        "--lang",
        "en",
        "--format",
        "yaml",
        "octocat/Hello-World#7",
      ]),
    /--format must be md or json/,
  );
  assert.throws(
    () => parseCliArgs(["--lang", "en"]),
    /Usage: npx tsx triage\.ts/,
  );
});

test("help and version parse before triage arguments and exit without credentials", () => {
  assert.deepEqual(parseCliCommand(["--help"]), { action: "help" });
  assert.deepEqual(parseCliCommand(["-h"]), { action: "help" });
  assert.deepEqual(parseCliCommand(["--version"]), { action: "version" });
  assert.deepEqual(parseCliCommand(["-v"]), { action: "version" });
  assert.match(HELP_TEXT, /Usage: npx tsx triage\.ts/);
  assert.match(HELP_TEXT, /--evidence-only/);
  assert.equal(TRIAGE_VERSION, "0.1.0");

  const triagePath = fileURLToPath(new URL("./triage.ts", import.meta.url));
  const emptyDirectory = mkdtempSync(join(tmpdir(), "maintainerkit-cli-"));
  try {
    for (const [flag, expected] of [
      ["--help", /Usage: npx tsx triage\.ts/],
      ["--version", /^0\.1\.0\r?\n$/],
    ] as const) {
      const result = spawnSync(process.execPath, [triagePath, flag], {
        cwd: emptyDirectory,
        encoding: "utf8",
        env: {
          PATH: process.env.PATH ?? "",
          SystemRoot: process.env.SystemRoot ?? "",
        },
      });
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stdout, expected);
    }
  } finally {
    rmSync(emptyDirectory, { recursive: true, force: true });
  }
});

test("evidence-only does not require an OpenAI API key", () => {
  assert.equal(
    validateCredentials(
      { lang: "en", evidenceOnly: true },
      { GITHUB_TOKEN: "read-only-github-token" },
    ),
    undefined,
  );
  assert.match(
    validateCredentials(
      { lang: "en", evidenceOnly: false },
      { GITHUB_TOKEN: "read-only-github-token" },
    ) ?? "",
    /OPENAI_API_KEY/,
  );
});

test("Chinese reports use Chinese headings and fallback", () => {
  const markdown = renderReport(
    {
      category: "回归",
      repro: 50,
      missing: "缺少操作步骤",
      duplicates: [],
      code: [],
      commit: [],
      ci: [],
      next: "补充步骤",
      reply: "请补充复现步骤。",
    },
    [],
    "zh",
  );

  assert.match(markdown, /## 问题分类与复现完整度/);
  assert.match(markdown, /## 可能重复的 Issue/);
  assert.match(markdown, /## 相关代码位置、Commit 和 CI 证据/);
  assert.match(markdown, /## 建议下一步动作/);
  assert.equal(markdown.match(/未找到/g)?.length, 4);
});

test("English reports use English headings and fallback", () => {
  const markdown = renderReport(
    {
      category: "Regression",
      repro: 50,
      missing: "Reproduction steps are missing",
      duplicates: [],
      code: [],
      commit: [],
      ci: [],
      next: "Ask for reproduction steps",
      reply: "Please add reproduction steps.",
    },
    [],
    "en",
  );

  assert.match(markdown, /## Issue category and reproduction completeness/);
  assert.match(markdown, /## Potential duplicate issues/);
  assert.match(markdown, /## Related code, commit, and CI evidence/);
  assert.match(markdown, /## Suggested next step/);
  assert.equal(markdown.match(/\bNone\b/g)?.length, 4);
});

test("English prompt instructions request English report content", () => {
  const zhPrompt = buildPromptInstructions("zh");
  const enPrompt = buildPromptInstructions("en");
  const prPrompt = buildPromptInstructions("en", "pr");

  assert.match(zhPrompt, /用中文为维护者分诊/);
  assert.match(enPrompt, /Triage this issue for a maintainer/);
  assert.match(enPrompt, /Use plain text in every free-form field/);
  assert.match(prPrompt, /Triage this pull request for a maintainer/);
  assert.doesNotMatch(prPrompt, /\p{Script=Han}/u);
});

test("prompt instructions constrain report IDs to evidence of the matching kind", () => {
  for (const targetType of ["issue", "pr"] as const) {
    const zhPrompt = buildPromptInstructions("zh", targetType);
    const enPrompt = buildPromptInstructions("en", targetType);

    assert.match(
      zhPrompt,
      /duplicates\[\]\.id 必须引用 kind 为 issue 的 evidence\[\]\.id/,
    );
    assert.match(zhPrompt, /绝不能填写 GitHub issue 编号/);
    assert.match(
      zhPrompt,
      /code、commit、ci 数组只能包含对应 kind 的 evidence\[\]\.id/,
    );
    assert.match(zhPrompt, /某类证据不存在时必须返回 \[\]/);

    assert.match(
      enPrompt,
      /duplicates\[\]\.id must be an evidence\[\]\.id whose kind is issue/,
    );
    assert.match(enPrompt, /never be a GitHub issue number/);
    assert.match(
      enPrompt,
      /code, commit, and ci arrays may contain only evidence\[\]\.id values whose kind matches the field/,
    );
    assert.match(enPrompt, /return \[\] for a kind with no matching evidence/);
    assert.doesNotMatch(enPrompt, /\p{Script=Han}/u);
  }
});

const reportEvidence: Evidence[] = [
  {
    kind: "code",
    label: "src/first.ts",
    url: "https://github.com/acme/widget/blob/abc/src/first.ts",
    excerpt: "first code excerpt",
  },
  {
    kind: "code",
    label: "src/second.ts",
    url: "https://github.com/acme/widget/blob/abc/src/second.ts",
    excerpt: "second code excerpt",
  },
  {
    kind: "commit",
    label: "abcdef1234",
    url: "https://github.com/acme/widget/commit/abcdef1234",
    excerpt: "commit excerpt",
  },
  {
    kind: "issue",
    label: "#294",
    url: "https://github.com/acme/widget/issues/294",
    excerpt: "related issue excerpt",
  },
];

test("validateReport accepts only evidence IDs for the matching field kind", () => {
  const validReport = {
    category: "bug",
    repro: 75,
    missing: "CI evidence is unavailable",
    duplicates: [{ id: 3, reason: "Same crash symptom" }],
    code: [0, 1],
    commit: [2],
    ci: [],
    next: "Ask for CI details",
    reply: "Could you share the CI logs?",
  };

  assert.deepEqual(validateReport(validReport, reportEvidence), []);
  assert.deepEqual(
    validateReport(
      {
        ...validReport,
        duplicates: [{ id: 294, reason: "GitHub issue number, not evidence ID" }],
        code: [2],
        commit: [0],
        ci: [0],
      },
      reportEvidence,
    ),
    ["duplicates", "code", "commit", "ci"],
  );
});

test("Chinese retry feedback lists invalid fields and exact evidence IDs by kind", () => {
  const feedback = buildRetryFeedback(
    ["duplicates", "ci"],
    reportEvidence,
    "zh",
  );

  assert.match(feedback, /上一轮缺失或无效字段：duplicates, ci/);
  assert.match(feedback, /duplicates\/issue: \[3\]/);
  assert.match(feedback, /code: \[0, 1\]/);
  assert.match(feedback, /commit: \[2\]/);
  assert.match(feedback, /ci: \[\]/);
});

test("English retry feedback is English-only and lists exact evidence IDs", () => {
  const feedback = buildRetryFeedback(
    ["duplicates", "ci"],
    reportEvidence,
    "en",
  );

  assert.match(
    feedback,
    /Invalid or missing fields from the previous response: duplicates, ci/,
  );
  assert.match(feedback, /duplicates\/issue: \[3\]/);
  assert.match(feedback, /code: \[0, 1\]/);
  assert.match(feedback, /commit: \[2\]/);
  assert.match(feedback, /ci: \[\]/);
  assert.match(feedback, /Return \[\] when no evidence of that kind exists/);
  assert.doesNotMatch(feedback, /\p{Script=Han}/u);
});

function evidenceBundleFixture(lang: "zh" | "en" = "en") {
  return buildEvidenceBundle(
    "acme/widget",
    {
      number: 42,
      title: "Crash after save",
      state: "open",
      body: "The application closes after saving.",
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-02T00:00:00Z",
      user: { login: "reporter" },
      labels: [{ name: "bug" }],
    },
    [
      {
        event: "commented",
        body: "I can reproduce this on version 1.2.",
        created_at: "2026-01-01T01:00:00Z",
        user: { login: "maintainer" },
      },
    ],
    [
      {
        kind: "commit",
        label: "abcdef1234",
        url: "https://github.com/acme/widget/commit/abcdef1234",
        excerpt:
          lang === "en"
            ? "Explicit reference: save crash"
            : "明确引用：保存崩溃",
      },
      {
        kind: "ci",
        label: "unit-tests",
        url: "https://github.com/acme/widget/commit/abcdef1234",
        excerpt:
          lang === "en"
            ? "checks · abcdef1234 · success"
            : "Checks · abcdef1234 · success",
      },
    ],
    [
      lang === "en"
        ? "checks could not be read: GitHub HTTP 403: /checks"
        : "Checks 未能读取：GitHub HTTP 403: /checks",
    ],
  );
}

function pullEvidenceBundleFixture(lang: "zh" | "en" = "en") {
  const headSha = "a".repeat(40);
  return buildEvidenceBundle(
    "acme/widget",
    {
      number: 77,
      title: "Cache lookups",
      state: "open",
      body: "Fixes #12 and improves cache lookups.",
      created_at: "2026-02-01T00:00:00Z",
      updated_at: "2026-02-02T00:00:00Z",
      user: { login: "contributor" },
      labels: [{ name: "performance" }],
      pull_request: {},
    },
    [
      {
        event: "commented",
        body: "Please add a benchmark.",
        created_at: "2026-02-01T01:00:00Z",
        user: { login: "maintainer" },
      },
    ],
    [
      {
        kind: "issue",
        label: "#12",
        url: "https://github.com/acme/widget/issues/12",
        excerpt:
          lang === "en"
            ? "Slow cache lookup\nLookups are slow."
            : "缓存查询缓慢\n查询速度较慢。",
      },
      {
        kind: "code",
        label: "src/cache.ts · modified · +3 / -1",
        url: `https://github.com/acme/widget/blob/${headSha}/src/cache.ts`,
        excerpt: "@@ -1 +1 @@\n-return miss;\n+return hit;",
      },
      {
        kind: "commit",
        label: headSha.slice(0, 10),
        url: `https://github.com/acme/widget/commit/${headSha}`,
        excerpt:
          lang === "en"
            ? "Pull request commit: Improve cache lookup"
            : "Pull Request 提交：改进缓存查询",
      },
      {
        kind: "ci",
        label: "unit-tests",
        url: `https://github.com/acme/widget/commit/${headSha}`,
        excerpt:
          lang === "en"
            ? "pull request head · aaaaaaaaaa · success"
            : "Pull Request HEAD · aaaaaaaaaa · success",
      },
    ],
    [
      lang === "en"
        ? "commit status could not be read: GitHub HTTP 403: /status"
        : "Commit Status 未能读取：GitHub HTTP 403: /status",
    ],
    {
      draft: false,
      merged: false,
      baseRef: "main",
      headRef: "feature/cache",
      headSha,
      additions: 18,
      deletions: 4,
      changedFiles: 1,
    },
  );
}

test("evidence-only Markdown renders issue metadata, discussion, and evidence", () => {
  const markdown = renderEvidenceBundle(evidenceBundleFixture(), "en", "md");

  assert.match(markdown, /# MaintainerKit evidence bundle/);
  assert.match(markdown, /Repository: acme\/widget/);
  assert.match(markdown, /#42/);
  assert.match(markdown, /## Issue discussion/);
  assert.match(markdown, /### \[0\] commit/);
  assert.match(markdown, /Explicit reference: save crash/);
  assert.match(markdown, /## Collection limits/);
});

test("evidence-only JSON uses stable evidence IDs and collection limits", () => {
  const parsed = JSON.parse(
    renderEvidenceBundle(evidenceBundleFixture(), "en", "json"),
  );

  assert.equal(parsed.formatVersion, 1);
  assert.equal(parsed.repo, "acme/widget");
  assert.equal(parsed.issue.number, 42);
  assert.deepEqual(parsed.issue.labels, ["bug"]);
  assert.equal(parsed.discussion[0].author, "maintainer");
  assert.deepEqual(
    parsed.evidence.map((item: { id: number }) => item.id),
    [0, 1],
  );
  assert.match(parsed.collectionLimits[0], /GitHub HTTP 403/);
});

test("triage JSON renders the model report beside the evidence bundle", () => {
  const report = {
    category: "Crash",
    repro: 75,
    missing: "The exact save action is unclear",
    duplicates: [],
    code: [],
    commit: [0],
    ci: [1],
    next: "Mirror the save flow",
    reply: "Please provide the exact save action.",
  };
  const parsed = JSON.parse(
    renderTriageOutput(
      report,
      evidenceBundleFixture(),
      [],
      "en",
      "json",
    ),
  );

  assert.equal(parsed.formatVersion, 1);
  assert.equal(parsed.report.category, "Crash");
  assert.deepEqual(parsed.report.commit, [0]);
  assert.equal(parsed.evidence[1].kind, "ci");
});

test("English evidence-only output has no Chinese interface text", () => {
  const bundle = evidenceBundleFixture("en");
  const markdown = renderEvidenceBundle(bundle, "en", "md");
  const json = renderEvidenceBundle(bundle, "en", "json");
  const report = renderTriageOutput(
    {
      category: "Crash",
      repro: 75,
      missing: "The exact save action is unclear",
      duplicates: [],
      code: [],
      commit: [0],
      ci: [1],
      next: "Mirror the save flow",
      reply: "Please provide the exact save action.",
    },
    bundle,
    [],
    "en",
    "md",
  );

  assert.doesNotMatch(markdown, /\p{Script=Han}/u);
  assert.doesNotMatch(json, /\p{Script=Han}/u);
  assert.doesNotMatch(report, /\p{Script=Han}/u);
});

test("Chinese evidence-only output keeps localized interface text", () => {
  const markdown = renderEvidenceBundle(
    evidenceBundleFixture("zh"),
    "zh",
    "md",
  );

  assert.match(markdown, /# MaintainerKit 证据包/);
  assert.match(markdown, /## Issue 讨论/);
  assert.match(markdown, /## 采集限制/);
});

test("pull request evidence renders Markdown and JSON in English", () => {
  const bundle = pullEvidenceBundleFixture("en");
  const markdown = renderEvidenceBundle(bundle, "en", "md");
  const parsed = JSON.parse(renderEvidenceBundle(bundle, "en", "json"));

  assert.match(
    markdown,
    /# MaintainerKit pull request evidence bundle/,
  );
  assert.match(markdown, /## Pull request metadata/);
  assert.match(markdown, /Base branch: main/);
  assert.match(markdown, /Head commit: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/);
  assert.match(markdown, /## Pull request discussion/);
  assert.match(markdown, /### \[1\] code/);
  assert.match(markdown, /\+3 \/ -1/);
  assert.doesNotMatch(markdown, /\p{Script=Han}/u);

  assert.equal(parsed.formatVersion, 1);
  assert.equal(parsed.targetType, "pr");
  assert.deepEqual(parsed.pullRequest, {
    draft: false,
    merged: false,
    baseRef: "main",
    headRef: "feature/cache",
    headSha: "a".repeat(40),
    additions: 18,
    deletions: 4,
    changedFiles: 1,
  });
  assert.deepEqual(
    parsed.evidence.map((item: { kind: string }) => item.kind),
    ["issue", "code", "commit", "ci"],
  );
  assert.doesNotMatch(JSON.stringify(parsed), /\p{Script=Han}/u);
});

test("pull request evidence renders Markdown and JSON in Chinese", () => {
  const bundle = pullEvidenceBundleFixture("zh");
  const markdown = renderEvidenceBundle(bundle, "zh", "md");
  const parsed = JSON.parse(renderEvidenceBundle(bundle, "zh", "json"));

  assert.match(markdown, /# MaintainerKit PR 证据包/);
  assert.match(markdown, /## Pull Request 元数据/);
  assert.match(markdown, /目标分支：main/);
  assert.match(markdown, /## PR 讨论/);
  assert.match(markdown, /## 采集限制/);
  assert.equal(parsed.targetType, "pr");
  assert.equal(parsed.pullRequest.headRef, "feature/cache");
});

test("pull request reports render Markdown and JSON in both languages", () => {
  const bundle = pullEvidenceBundleFixture("en");
  const report = {
    category: "Performance change",
    repro: 75,
    missing: "Benchmark results are not included",
    duplicates: [{ id: 0, reason: "The pull request targets the reported slow lookup" }],
    code: [1],
    commit: [2],
    ci: [3],
    next: "Ask for benchmark results",
    reply: "Please include benchmark results for the cache path.",
  };
  const english = renderTriageOutput(report, bundle, [], "en", "md");
  const englishJson = JSON.parse(
    renderTriageOutput(report, bundle, [], "en", "json"),
  );
  assert.match(
    english,
    /## Pull request category and context completeness/,
  );
  assert.match(english, /## Pull request context/);
  assert.match(english, /## Referenced issues/);
  assert.doesNotMatch(english, /\p{Script=Han}/u);
  assert.equal(englishJson.targetType, "pr");
  assert.deepEqual(englishJson.report.code, [1]);
  assert.doesNotMatch(JSON.stringify(englishJson), /\p{Script=Han}/u);

  const chineseBundle = pullEvidenceBundleFixture("zh");
  const chineseReport = {
    ...report,
    category: "性能改动",
    missing: "缺少基准测试结果",
    duplicates: [{ id: 0, reason: "该 Pull Request 针对已报告的查询缓慢问题" }],
    next: "要求补充基准测试结果",
    reply: "请补充缓存路径的基准测试结果。",
  };
  const chinese = renderTriageOutput(
    chineseReport,
    chineseBundle,
    [],
    "zh",
    "md",
  );
  const chineseJson = JSON.parse(
    renderTriageOutput(chineseReport, chineseBundle, [], "zh", "json"),
  );
  assert.match(chinese, /## Pull Request 分类与上下文完整度/);
  assert.match(chinese, /## Pull Request 上下文/);
  assert.match(chinese, /## 关联 Issue/);
  assert.equal(chineseJson.targetType, "pr");
  assert.equal(chineseJson.report.category, "性能改动");
});

test("extracts only explicit same-repository pull request URLs", () => {
  const text = [
    "Fix in https://github.com/Acme/Widget/pull/12).",
    "<https://github.com/acme/widget/pull/34>",
    "Duplicate https://github.com/acme/widget/pull/12",
    "Other https://github.com/acme/other/pull/56",
    "Lookalike https://github.com.evil/acme/widget/pull/78",
    "Nested https://github.com/acme/widget/pull/90/files",
    "Zero https://github.com/acme/widget/pull/0",
    "Injected https://github.com/acme/widget/pull/91@evil",
    "Insecure http://github.com/acme/widget/pull/92",
    "Query https://github.com/acme/widget/pull/56?diff=split",
  ].join("\n");

  assert.deepEqual(sameRepoPullIds(text, "acme/widget"), [
    "12",
    "34",
    "56",
  ]);
});

test("caps distinct pull request references", () => {
  const text = Array.from(
    { length: 8 },
    (_, index) => `https://github.com/acme/widget/pull/${index + 1}`,
  ).join(" ");

  assert.deepEqual(sameRepoPullIds(text, "acme/widget"), [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
  ]);
  assert.deepEqual(sameRepoPullIds(text, "acme/widget", 2), ["1", "2"]);
});

test("extracts bounded deduplicated same-repository issue references", () => {
  const text = [
    "Fixes #12 and acme/widget#34.",
    "Related https://github.com/Acme/Widget/issues/56#issuecomment-1",
    "Duplicate #12 and https://github.com/acme/widget/issues/34",
    "Foreign fiddle/sticks#78",
    "Other repository https://github.com/acme/other/issues/90",
    "Pull request is not an issue https://github.com/acme/widget/pull/91",
    "Lookalike https://github.com.evil/acme/widget/issues/92",
  ].join("\n");

  assert.deepEqual(sameRepoIssueIds(text, "acme/widget"), [
    "12",
    "34",
    "56",
  ]);
  assert.deepEqual(sameRepoIssueIds(text, "acme/widget", 2), ["12", "34"]);
});

test("uses only verified commit-pinned GitHub blob URLs for pull request files", () => {
  const removedFileUrl =
    "https://github.com/changesets/changesets/blob/e7b07117723c9c24568a48a35638aa582958315e/eslint.config.js";
  const fallback = "https://github.com/changesets/changesets/pull/2411/files";

  assert.equal(
    pullFileEvidenceUrl(
      "changesets/changesets",
      "2411",
      "eslint.config.js",
      removedFileUrl,
    ),
    removedFileUrl,
  );
  for (const invalid of [
    null,
    "https://github.com/changesets/changesets/blob/main/eslint.config.js",
    "https://github.com/changesets/other/blob/e7b07117723c9c24568a48a35638aa582958315e/eslint.config.js",
    "https://github.com.evil/changesets/changesets/blob/e7b07117723c9c24568a48a35638aa582958315e/eslint.config.js",
    "https://github.com/changesets/changesets/blob/e7b07117723c9c24568a48a35638aa582958315e/README.md",
  ])
    assert.equal(
      pullFileEvidenceUrl(
        "changesets/changesets",
        "2411",
        "eslint.config.js",
        invalid,
      ),
      fallback,
    );
});

test("does not create issue evidence from an unverified PR reference", () => {
  const url = "https://github.com/acme/widget/issues/12";

  assert.equal(verifiedIssueEvidence("12", null, url), undefined);
  assert.equal(
    verifiedIssueEvidence(
      "12",
      { title: "A pull request", body: null, pull_request: {} },
      url,
    ),
    undefined,
  );
  assert.deepEqual(
    verifiedIssueEvidence(
      "12",
      { title: "Verified issue", body: "Details" },
      url,
    ),
    {
      kind: "issue",
      label: "#12",
      url,
      excerpt: "Verified issue\nDetails",
    },
  );
});
