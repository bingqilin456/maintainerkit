import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPromptInstructions,
  parseCliArgs,
  renderReport,
  sameRepoPullIds,
} from "./triage.ts";

test("CLI parsing keeps the positional argument backward compatible", () => {
  assert.deepEqual(parseCliArgs(["octocat/Hello-World#7"]), {
    repo: "octocat/Hello-World",
    issue: "7",
    lang: "zh",
  });
});

test("CLI parsing accepts language and output flags in any order", () => {
  assert.deepEqual(
    parseCliArgs([
      "--out",
      "reports/issue-7.md",
      "octocat/Hello-World#7",
      "--lang",
      "en",
    ]),
    {
      repo: "octocat/Hello-World",
      issue: "7",
      lang: "en",
      out: "reports/issue-7.md",
    },
  );
});

test("CLI parsing rejects invalid flags and positional arguments", () => {
  const invalid = [
    [],
    ["octocat/Hello-World#7", "extra"],
    ["octocat/Hello-World#7", "--unknown"],
    ["octocat/Hello-World#0"],
    ["--lang", "fr", "octocat/Hello-World#7"],
    ["--lang"],
    ["--out"],
    ["--out", "--lang", "en", "octocat/Hello-World#7"],
    ["--lang", "en", "--lang", "zh", "octocat/Hello-World#7"],
    ["--out", "one.md", "--out", "two.md", "octocat/Hello-World#7"],
  ];

  for (const args of invalid)
    assert.throws(() => parseCliArgs(args), { name: "Error" });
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
