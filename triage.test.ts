import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEvidenceBundle,
  buildPromptInstructions,
  parseCliArgs,
  renderEvidenceBundle,
  renderReport,
  renderTriageOutput,
  sameRepoPullIds,
  validateCredentials,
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

  assert.match(zhPrompt, /用中文为维护者分诊/);
  assert.match(enPrompt, /Triage this issue for a maintainer/);
  assert.match(enPrompt, /Use plain text in every free-form field/);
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
