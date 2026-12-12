import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  HELP_TEXT,
  TRIAGE_VERSION,
  buildEvidenceBundle,
  buildPromptInstructions,
  buildRetryFeedback,
  parseCliArgs,
  parseCliCommand,
  pullFileEvidenceUrl,
  rankIssueCodePaths,
  renderEvidenceBundle,
  renderReport,
  renderTriageOutput,
  sameRepoCommitShas,
  sameRepoIssueIds,
  sameRepoPullIds,
  selectIssueCodeLines,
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

test("CLI parsing accepts full GitHub Issue and pull request URLs", () => {
  const targets = [
    [
      "https://github.com/octocat/Hello-World/issues/7",
      "octocat/Hello-World",
      "7",
    ],
    [
      "https://github.com/octocat/Hello-World/issues/7/?sort=created#issuecomment-123",
      "octocat/Hello-World",
      "7",
    ],
    [
      "https://github.com/octocat/Hello-World/pull/8",
      "octocat/Hello-World",
      "8",
    ],
    [
      "https://github.com/octocat/Hello-World/pull/8/files/",
      "octocat/Hello-World",
      "8",
    ],
    [
      "https://github.com/octocat/Hello-World/pull/8/commits?per_page=10",
      "octocat/Hello-World",
      "8",
    ],
    [
      "https://github.com/octocat/Hello-World/pull/8/checks#check-run-123",
      "octocat/Hello-World",
      "8",
    ],
  ] as const;

  for (const [input, repo, issue] of targets)
    assert.deepEqual(parseCliArgs([input]), {
      repo,
      issue,
      lang: "zh",
      format: "md",
      evidenceOnly: false,
    });
});

test("CLI parsing rejects unsafe or unsupported GitHub URLs", () => {
  const invalid = [
    "http://github.com/octocat/Hello-World/issues/7",
    "https://example.com/octocat/Hello-World/issues/7",
    "https://user:password@github.com/octocat/Hello-World/issues/7",
    "https://github.com/octocat/Hello-World/issues/new",
    "https://github.com/octocat/Hello-World/issues/0",
    "https://github.com/octocat/Hello-World/pull/8/unknown",
    "https://github.com/../octocat/Hello-World/issues/7",
    "https://github.com/octocat/../octocat/Hello-World/issues/7",
    "https://github.com/%2e%2e/octocat/Hello-World/issues/7",
    "owner/..#7",
  ];

  for (const input of invalid)
    assert.throws(() => parseCliArgs([input]), {
      name: "Error",
      message: /GitHub Issue\/PR URL/,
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
  assert.match(HELP_TEXT, /GitHub Issue\/PR URL/);
  assert.match(HELP_TEXT, /--evidence-only/);
  assert.equal(TRIAGE_VERSION, "0.2.6");

  const triagePath = fileURLToPath(new URL("./triage.ts", import.meta.url));
  const emptyDirectory = mkdtempSync(join(tmpdir(), "maintainerkit-cli-"));
  try {
    for (const [flag, expected] of [
      ["--help", /Usage: npx tsx triage\.ts/],
      ["--version", /^0\.2\.6\r?\n$/],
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
      {},
    ),
    undefined,
  );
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

type MockedRequest = {
  url: string;
  method: string;
  authorization: string | null;
};

function runMockedEvidenceOnly(
  options: {
    githubToken?: string;
    rateLimitMode?: "primary" | "retry-after" | "required";
    target?: "issue" | "pr";
    pullRequestFailure?: "detail" | "files" | "commits";
    collectionFixture?: "healthy" | "overflow";
    explicitTextFixture?: boolean;
    explicitCodeFixture?: boolean;
    commitReferenceFixture?: boolean;
    lang?: "en" | "zh";
  } = {},
) {
  const triagePath = fileURLToPath(new URL("./triage.ts", import.meta.url));
  const directory = mkdtempSync(join(tmpdir(), "maintainerkit-anonymous-"));
  const preloadPath = join(directory, "mock-fetch.mjs");
  const requestLogPath = join(directory, "requests.json");
  writeFileSync(
    preloadPath,
    String.raw`
import { writeFileSync } from "node:fs";

const requests = [];
const rateLimitMode = process.env.MOCK_RATE_LIMIT_MODE || "";
const target = process.env.MOCK_TARGET || "issue";
const pullRequestFailure = process.env.MOCK_PULL_REQUEST_FAILURE || "";
const collectionFixture = process.env.MOCK_COLLECTION_FIXTURE || "";
const explicitTextFixture = process.env.MOCK_EXPLICIT_TEXT_FIXTURE === "1";
const explicitCodeFixture = process.env.MOCK_EXPLICIT_CODE_FIXTURE === "1";
const commitReferenceFixture = process.env.MOCK_COMMIT_REFERENCE_FIXTURE === "1";
let rateLimitSent = false;
const sha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const referencedCommitSha = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const missingCommitSha = "dddddddddddddddddddddddddddddddddddddddd";
const timelineCommitSha = "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
const linkedPullHeadSha = "ffffffffffffffffffffffffffffffffffffffff";
const mergedCommitSha = "9999999999999999999999999999999999999999";
const foreignCommitSha = "8888888888888888888888888888888888888888";
const response = (status, body, headers = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: new Headers(headers),
  json: async () => body,
});

globalThis.fetch = async (input, init = {}) => {
  const url = String(input);
  const headers = new Headers(init.headers);
  requests.push({
    url,
    method: init.method || "GET",
    authorization: headers.get("authorization"),
  });
  if (url.includes("/chat/completions")) return response(500, {});
  if (url === "https://api.github.com/repos/acme/widget/issues/7") {
    if (rateLimitMode === "required")
      return response(429, {}, { "retry-after": "3" });
    return response(200, {
      number: 7,
      title: "Crash when saving",
      state: "open",
      body:
        target === "pr"
          ? "Improves cache lookups."
          : commitReferenceFixture
            ? "The discussion links https://github.com/Acme/Widget/commit/" +
              referencedCommitSha +
              "."
            : explicitCodeFixture
            ? "The backend is in \x60backend/internal/debate/neon_dojo.go\x60, the stylesheet is \x60frontend/src/styles/theme.css\x60, and the scenario notes are \x60docs/debate-context.md\x60. Generic terms \x60personalModel\x60 and \x60probe.py\x60 are not path references."
            : explicitTextFixture
            ? "Check \x60frontend/src/styles/theme.css\x60 and \x60README.md\x60 for \x60ThemeBackgroundContract\x60. Standalone README.md and docs/guide.md are not references."
            : "The save failure crashes the app",
      html_url: "https://github.com/acme/widget/issues/7",
      user: { login: "reporter" },
      labels: [{ name: "bug" }],
      ...(target === "pr" ? { pull_request: {} } : {}),
    });
  }
  if (url.includes("/issues/7/timeline")) {
    if (!commitReferenceFixture) return response(200, []);
    return response(200, [
      {
        event: "committed",
        commit_url:
          "https://api.github.com/repos/acme/widget/commits/" +
          timelineCommitSha,
      },
      {
        event: "commented",
        body:
          "The same link is https://github.com/acme/widget/commit/" +
          referencedCommitSha +
          ". A missing commit is https://github.com/acme/widget/commit/" +
          missingCommitSha +
          ". Reject the abbreviated link https://github.com/acme/widget/commit/" +
          referencedCommitSha.slice(0, 7) +
          " and the foreign link https://github.com/acme/other/commit/" +
          foreignCommitSha +
          ". The timeline already has https://github.com/acme/widget/commit/" +
          timelineCommitSha +
          ". See https://github.com/acme/widget/pull/9.",
      },
    ]);
  }
  if (target === "pr" && url === "https://api.github.com/repos/acme/widget/pulls/7") {
    if (pullRequestFailure === "detail")
      return response(429, {}, { "retry-after": "4" });
    return response(200, {
      title: "Cache lookups",
      draft: false,
      merged: false,
      merge_commit_sha: null,
      base: { ref: "main" },
      head: { ref: "feature/cache", sha },
      additions: 5,
      deletions: 2,
      changed_files: collectionFixture === "overflow" ? 51 : 1,
      commits: collectionFixture === "overflow" ? 21 : 1,
    });
  }
  if (
    commitReferenceFixture &&
    url === "https://api.github.com/repos/acme/widget/pulls/9"
  )
    return response(200, {
      title: "Candidate fix",
      draft: false,
      merged: true,
      merge_commit_sha: mergedCommitSha,
      base: { ref: "main" },
      head: { ref: "fix/crash", sha: linkedPullHeadSha },
      additions: 2,
      deletions: 1,
      changed_files: 1,
      commits: 1,
    });
  if (
    target === "pr" &&
    url.startsWith("https://api.github.com/repos/acme/widget/pulls/7/files")
  ) {
    if (pullRequestFailure === "files") return response(403, {});
    if (collectionFixture === "overflow")
      return response(
        200,
        Array.from({ length: 50 }, (_, index) => ({
          filename: "src/file-" + (index + 1) + ".ts",
          status: "modified",
          additions: 1,
          deletions: 0,
          changes: 1,
          blob_url:
            "https://github.com/acme/widget/blob/" +
            sha +
            "/src/file-" +
            (index + 1) +
            ".ts",
          patch: "@@ -1 +1 @@\n-old;\n+new;",
        })),
      );
    return response(200, [
      {
        filename: "src/cache.ts",
        status: "modified",
        additions: 3,
        deletions: 1,
        changes: 4,
        blob_url:
          "https://github.com/acme/widget/blob/" + sha + "/src/cache.ts",
        patch: "@@ -1 +1 @@\n-return miss;\n+return hit;",
      },
    ]);
  }
  if (
    target === "pr" &&
    url.startsWith("https://api.github.com/repos/acme/widget/pulls/7/commits")
  ) {
    if (pullRequestFailure === "commits")
      return response(429, {}, { "retry-after": "5" });
    if (collectionFixture === "overflow")
      return response(
        200,
        Array.from({ length: 20 }, (_, index) => ({
          sha: (index + 1).toString(16).padStart(40, "c"),
          commit: { message: "Pull request commit " + (index + 1) },
        })),
      );
    return response(200, [
      { sha, commit: { message: "Improve cache lookup" } },
    ]);
  }
  if (
    target === "pr" &&
    collectionFixture &&
    url ===
      "https://api.github.com/repos/acme/widget/commits/" +
        sha +
        "/check-runs?per_page=100"
  ) {
    const count = collectionFixture === "overflow" ? 25 : 1;
    return response(200, {
      total_count: count,
      check_runs: Array.from({ length: count }, (_, index) => ({
        name: "check-" + (index + 1),
        html_url:
          "https://github.com/acme/widget/commit/" +
          sha +
          "/checks/" +
          (index + 1),
        status: "completed",
        conclusion: "success",
      })),
    });
  }
  if (
    target === "pr" &&
    collectionFixture &&
    url ===
      "https://api.github.com/repos/acme/widget/commits/" +
        sha +
        "/status?per_page=100"
  ) {
    const count = collectionFixture === "overflow" ? 18 : 1;
    return response(200, {
      ...(collectionFixture === "healthy" ? { total_count: 1 } : {}),
      statuses: Array.from({ length: count }, (_, index) => ({
        context: "status-" + (index + 1),
        state: "success",
      })),
    });
  }
  if (url.includes("/issues?state=all")) return response(200, []);
  if (url === "https://api.github.com/repos/acme/widget")
    return response(200, { default_branch: "main" });
  if (
    commitReferenceFixture &&
    url ===
      "https://api.github.com/repos/acme/widget/commits/" +
        referencedCommitSha
  )
    return response(200, {
      sha: referencedCommitSha,
      commit: { message: "Handle the reported crash" },
    });
  if (
    commitReferenceFixture &&
    url ===
      "https://api.github.com/repos/acme/widget/commits/" + missingCommitSha
  )
    return response(404, {});
  if (
    commitReferenceFixture &&
    (url ===
      "https://api.github.com/repos/acme/widget/commits/" +
        timelineCommitSha +
        "/check-runs?per_page=100" ||
      url ===
        "https://api.github.com/repos/acme/widget/commits/" +
          linkedPullHeadSha +
          "/check-runs?per_page=100")
  )
    return response(200, { total_count: 0, check_runs: [] });
  if (
    commitReferenceFixture &&
    (url ===
      "https://api.github.com/repos/acme/widget/commits/" +
        timelineCommitSha +
        "/status?per_page=100" ||
      url ===
        "https://api.github.com/repos/acme/widget/commits/" +
          linkedPullHeadSha +
          "/status?per_page=100")
  )
    return response(200, { total_count: 0, statuses: [] });
  if (url.includes("/commits?per_page=20"))
    return response(200, [
      { sha, commit: { message: "Recent work on crash handling" } },
    ]);
  if (url.includes("/search/code"))
    return response(200, { items: [{ path: "src/crash.ts" }] });
  if (url.includes("/git/trees/"))
    return response(200, {
      tree: [
        { path: "src/crash.ts", type: "blob", size: 80 },
        { path: "docs/crash.ts", type: "blob", size: 80 },
        {
          path: "frontend/src/styles/theme.css",
          type: "blob",
          size: 80,
        },
        { path: "README.md", type: "blob", size: 80 },
        { path: "docs/guide.md", type: "blob", size: 80 },
        ...(explicitCodeFixture
          ? [
              {
                path: "backend/internal/debate/probe.py",
                type: "blob",
                size: 80,
              },
              {
                path: "backend/internal/debate/neon_dojo.go",
                type: "blob",
                size: 80,
              },
              {
                path: "frontend/src/components/debate/PersonalModelPanel.vue",
                type: "blob",
                size: 80,
              },
              {
                path: "docs/debate-context.md",
                type: "blob",
                size: 80,
              },
            ]
          : []),
      ],
      truncated: false,
    });
  if (url.includes("/contents/")) {
    if (rateLimitMode && !rateLimitSent) {
      rateLimitSent = true;
      if (rateLimitMode === "primary")
        return response(
          403,
          {},
          { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1" },
        );
      return response(429, {}, { "retry-after": "7" });
    }
    const content =
      url.includes("/contents/frontend/src/styles/theme.css")
        ? ":root {\n  --ThemeBackgroundContract: red;\n  background: var(--ThemeBackgroundContract);\n}"
        : url.includes("/contents/README.md")
          ? "# Widget\n\nThemeBackgroundContract notes for the theme."
          : "export const crash = true;";
    return response(200, {
      content: Buffer.from(content).toString("base64"),
    });
  }
  return response(404, {});
};

process.on("exit", () => {
  writeFileSync(process.env.MOCK_REQUEST_LOG, JSON.stringify(requests));
});
`,
    "utf8",
  );

  const env: NodeJS.ProcessEnv = {
    PATH: process.env.PATH ?? "",
    SystemRoot: process.env.SystemRoot ?? "",
    TEMP: directory,
    TMP: directory,
    MOCK_REQUEST_LOG: requestLogPath,
    MOCK_RATE_LIMIT_MODE: options.rateLimitMode ?? "",
    MOCK_TARGET: options.target ?? "issue",
    MOCK_PULL_REQUEST_FAILURE: options.pullRequestFailure ?? "",
    MOCK_COLLECTION_FIXTURE: options.collectionFixture ?? "",
    MOCK_EXPLICIT_TEXT_FIXTURE: options.explicitTextFixture ? "1" : "",
    MOCK_EXPLICIT_CODE_FIXTURE: options.explicitCodeFixture ? "1" : "",
    MOCK_COMMIT_REFERENCE_FIXTURE: options.commitReferenceFixture ? "1" : "",
    OPENAI_API_KEY: "must-not-be-used-in-evidence-only",
  };
  if (options.githubToken)
    env.GITHUB_TOKEN = options.githubToken;

  try {
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        pathToFileURL(preloadPath).href,
        triagePath,
        "acme/widget#7",
        "--evidence-only",
        "--format",
        "json",
        "--lang",
        options.lang ?? "en",
      ],
      {
        cwd: directory,
        encoding: "utf8",
        env,
        timeout: 20_000,
      },
    );
    assert.equal(
      existsSync(requestLogPath),
      true,
      "mock preload did not log requests: " + result.stderr,
    );
    const requests = JSON.parse(
      readFileSync(requestLogPath, "utf8"),
    ) as MockedRequest[];
    return { result, requests };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("anonymous evidence-only reads public data without auth or OpenAI", () => {
  const { result, requests } = runMockedEvidenceOnly();

  assert.equal(result.status, 0, result.stderr);
  assert.ok(requests.length > 0);
  assert.ok(
    requests.every(
      (request) =>
        request.method === "GET" && request.authorization === null,
    ),
  );
  assert.ok(
    requests.every(
      (request) =>
        !request.url.includes("/search/code") &&
        !request.url.includes("/chat/completions"),
    ),
  );

  const output = JSON.parse(result.stdout);
  assert.match(
    output.collectionLimits.join("\n"),
    /skipped authenticated GitHub code search.*path only/i,
  );
  assert.deepEqual(
    output.evidence
      .filter((item: { kind: string }) => item.kind === "code")
      .map((item: { label: string }) => item.label),
    ["src/crash.ts:1", "docs/crash.ts:1"],
  );
});

test("explicit text references produce file-only evidence without generic scans", () => {
  const { result, requests } = runMockedEvidenceOnly({
    explicitTextFixture: true,
  });

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    requests.every((request) => !request.url.includes("docs%2Fguide.md")),
  );
  assert.ok(
    requests.every((request) => !request.url.includes("/search/code")),
  );
  const output = JSON.parse(result.stdout);
  assert.match(
    output.collectionLimits.join("\n"),
    /skipped authenticated GitHub code search/i,
  );
  const code = output.evidence.filter(
    (item: { kind: string }) => item.kind === "code",
  );
  assert.deepEqual(
    code.slice(0, 2).map((item: { label: string }) => item.label),
    ["frontend/src/styles/theme.css", "README.md"],
  );
  assert.match(
    code[0].url,
    /\/blob\/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\/frontend\/src\/styles\/theme\.css$/,
  );
  assert.match(
    code[1].url,
    /\/blob\/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\/README\.md$/,
  );
  for (const item of code.slice(0, 2)) {
    assert.doesNotMatch(item.label, /:\d+$/);
    assert.doesNotMatch(item.url, /#L\d+$/);
    assert.match(item.excerpt, /line matching is not performed/i);
  }
});

test("explicit text references still use authenticated code search", () => {
  const { result, requests } = runMockedEvidenceOnly({
    explicitTextFixture: true,
    githubToken: "read-only-github-token",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    requests.some((request) => request.url.includes("/search/code")),
  );
});

test("tree-verified explicit source paths exclude generic candidates and code search", () => {
  const { result, requests } = runMockedEvidenceOnly({
    explicitCodeFixture: true,
    githubToken: "read-only-github-token",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    requests.every((request) => !request.url.includes("/search/code")),
  );
  assert.ok(
    requests.every(
      (request) =>
        !request.url.includes("PersonalModelPanel.vue") &&
        !request.url.includes("probe.py"),
    ),
  );

  const output = JSON.parse(result.stdout);
  assert.deepEqual(
    output.evidence
      .filter((item: { kind: string }) => item.kind === "code")
      .map((item: { label: string }) => item.label),
    [
      "backend/internal/debate/neon_dojo.go",
      "frontend/src/styles/theme.css",
      "docs/debate-context.md",
    ],
  );
});

test("authenticated evidence-only keeps GitHub authorization and code search", () => {
  const { result, requests } = runMockedEvidenceOnly({
    githubToken: "read-only-github-token",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.ok(
    requests.every(
      (request) =>
        request.authorization === "Bearer read-only-github-token",
    ),
  );
  assert.ok(
    requests.some((request) => request.url.includes("/search/code")),
  );
  assert.ok(
    requests.every(
      (request) => !request.url.includes("/chat/completions"),
    ),
  );
});

test("explicit GitHub rate limits stop later requests and add one limit note", () => {
  for (const [mode, status] of [
    ["primary", /GitHub rate limit reached \(HTTP 403/],
    ["retry-after", /GitHub rate limit reached \(HTTP 429; Retry-After: 7\)/],
  ] as const) {
    const { result, requests } = runMockedEvidenceOnly({
      githubToken: "read-only-github-token",
      rateLimitMode: mode,
    });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(
      requests.filter((request) => request.url.includes("/contents/")).length,
      1,
    );
    const output = JSON.parse(result.stdout);
    const rateLimitNotes = output.collectionLimits.filter(
      (note: string) => /rate limit/i.test(note),
    );
    assert.equal(rateLimitNotes.length, 1);
    assert.match(rateLimitNotes[0], /no automatic retry/i);
    assert.match(result.stderr, /^$/);
    assert.ok(status.test(rateLimitNotes[0]), rateLimitNotes[0]);
  }
});

test("a required endpoint still fails when GitHub rate limits it", () => {
  const { result, requests } = runMockedEvidenceOnly({
    rateLimitMode: "required",
  });

  assert.equal(result.status, 1);
  assert.equal(requests.length, 1);
  assert.match(
    result.stderr,
    /GitHub rate limit reached \(HTTP 429; Retry-After: 3\)/,
  );
});

test("optional PR evidence failures preserve metadata and available evidence", () => {
  for (const [failure, expectedKind] of [
    ["files", "commit"],
    ["commits", "code"],
  ] as const) {
    const { result, requests } = runMockedEvidenceOnly({
      target: "pr",
      pullRequestFailure: failure,
    });

    assert.equal(result.status, 0, result.stderr);
    const output = JSON.parse(result.stdout);
    assert.equal(output.targetType, "pr");
    assert.equal(output.pullRequest.headSha, "a".repeat(40));
    assert.ok(
      output.evidence.some(
        (item: { kind: string }) => item.kind === expectedKind,
      ),
      JSON.stringify(output.evidence),
    );
    assert.match(
      output.collectionLimits.join("\n"),
      failure === "files"
        ? /changed files could not be read: GitHub HTTP 403/
        : /GitHub rate limit reached \(HTTP 429; Retry-After: 5\)/i,
    );
    assert.deepEqual(
      requests.slice(0, 3).map((request) => request.url),
      [
        "https://api.github.com/repos/acme/widget/issues/7",
        "https://api.github.com/repos/acme/widget/pulls/7",
        "https://api.github.com/repos/acme/widget/pulls/7/files?per_page=50",
      ],
    );
    assert.doesNotMatch(
      output.collectionLimits.join("\n"),
      failure === "files"
        ? /pull request changed files: sampled/i
        : /pull request commits: sampled/i,
    );
  }
});

test("PR evidence reports deterministic sampling without changing caps or requests", () => {
  const overflow = runMockedEvidenceOnly({
    target: "pr",
    collectionFixture: "overflow",
  });
  assert.equal(overflow.result.status, 0, overflow.result.stderr);
  const output = JSON.parse(overflow.result.stdout);
  const evidence = output.evidence as {
    id: number;
    kind: string;
    label: string;
    url: string;
    excerpt: string;
  }[];

  assert.deepEqual(
    evidence.map((item) => item.kind),
    [
      ...Array<string>(50).fill("code"),
      ...Array<string>(20).fill("commit"),
      ...Array<string>(24).fill("ci"),
    ],
  );
  assert.deepEqual(
    Object.keys(evidence[0]).sort(),
    ["excerpt", "id", "kind", "label", "url"],
  );
  assert.equal(evidence[49].label.startsWith("src/file-50.ts"), true);
  assert.equal(
    output.collectionLimits.filter((note: string) =>
      /sampled .* deterministically/i.test(note),
    ).length,
    4,
  );
  assert.match(
    output.collectionLimits.join("\n"),
    /pull request changed files: sampled 50 of 51 deterministically/,
  );
  assert.match(
    output.collectionLimits.join("\n"),
    /pull request commits: sampled 20 of 21 deterministically/,
  );
  assert.match(
    output.collectionLimits.join("\n"),
    /CI check runs \(commit aaaaaaaaaa\): sampled 12 of 25 deterministically/,
  );
  assert.match(
    output.collectionLimits.join("\n"),
    /commit statuses \(commit aaaaaaaaaa\): sampled 12 of 18 deterministically/,
  );
  assert.equal(overflow.requests.length, 7);
  assert.ok(overflow.requests.every((request) => !/[?&]page=/.test(request.url)));
  assert.equal(
    overflow.requests.filter((request) =>
      request.url.startsWith(
        "https://api.github.com/repos/acme/widget/pulls/7/files",
      ),
    ).length,
    1,
  );
  assert.equal(
    overflow.requests.filter((request) =>
      request.url.startsWith(
        "https://api.github.com/repos/acme/widget/pulls/7/commits",
      ),
    ).length,
    1,
  );

  const healthy = runMockedEvidenceOnly({
    target: "pr",
    collectionFixture: "healthy",
  });
  assert.equal(healthy.result.status, 0, healthy.result.stderr);
  const healthyOutput = JSON.parse(healthy.result.stdout);
  assert.deepEqual(
    healthyOutput.evidence.map((item: { kind: string }) => item.kind),
    ["code", "commit", "ci", "ci"],
  );
  assert.doesNotMatch(
    healthyOutput.collectionLimits.join("\n"),
    /sampled|确定性抽样/i,
  );
});

test("PR commit rate limit stops later requests but keeps collected evidence", () => {
  const { result, requests } = runMockedEvidenceOnly({
    target: "pr",
    pullRequestFailure: "commits",
  });

  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.pullRequest.headRef, "feature/cache");
  assert.deepEqual(
    output.evidence.map((item: { kind: string }) => item.kind),
    ["code"],
  );
  assert.equal(
    output.collectionLimits.filter((note: string) => /rate limit/i.test(note))
      .length,
    1,
  );
  const commitIndex = requests.findIndex((request) =>
    request.url.startsWith(
      "https://api.github.com/repos/acme/widget/pulls/7/commits",
    ),
  );
  assert.ok(commitIndex >= 0);
  assert.deepEqual(
    requests.slice(commitIndex + 1).map((request) => request.url),
    [],
  );
});

test("a required PR detail endpoint exits nonzero when rate limited", () => {
  const { result, requests } = runMockedEvidenceOnly({
    target: "pr",
    pullRequestFailure: "detail",
  });

  assert.equal(result.status, 1);
  assert.equal(requests.length, 2);
  assert.equal(result.stdout, "");
  assert.match(
    result.stderr,
    /GitHub rate limit reached \(HTTP 429; Retry-After: 4\)/,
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

test("extracts capped deduplicated exact same-repository commit URLs", () => {
  const first = "a".repeat(40);
  const second = "b".repeat(40);
  const third = "c".repeat(40);
  const text = [
    `See https://github.com/Acme/Widget/commit/${first}.`,
    `Duplicate https://github.com/acme/widget/commit/${first}#diff`,
    `Accept https://github.com/acme/widget/commit/${second}?plain=1`,
    `Accept https://github.com/acme/widget/commit/${third}/`,
    `Reject abbreviated https://github.com/acme/widget/commit/${third.slice(0, 7)}`,
    `Reject extra path https://github.com/acme/widget/commit/${third}/files`,
    `Reject foreign https://github.com/acme/other/commit/${third}`,
    `Reject lookalike https://github.com.evil/acme/widget/commit/${third}`,
    `Reject uppercase https://github.com/acme/widget/commit/${"D".repeat(40)}`,
  ].join("\n");

  assert.deepEqual(sameRepoCommitShas(text, "acme/widget"), [
    first,
    second,
    third,
  ]);
  assert.deepEqual(sameRepoCommitShas(text, "acme/widget", 2), [
    first,
    second,
  ]);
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

test("validates issue and comment commit links without changing evidence priority", () => {
  const recentCommitSha = "a".repeat(40);
  const referencedCommitSha = "b".repeat(40);
  const missingCommitSha = "d".repeat(40);
  const timelineCommitSha = "e".repeat(40);
  const mergedCommitSha = "9".repeat(40);
  const foreignCommitSha = "8".repeat(40);

  for (const lang of ["en", "zh"] as const) {
    const { result, requests } = runMockedEvidenceOnly({
      commitReferenceFixture: true,
      lang,
    });
    assert.equal(result.status, 0, result.stderr);

    const output = JSON.parse(result.stdout);
    const commitEvidence = output.evidence.filter(
      (item: { kind: string }) => item.kind === "commit",
    );
    assert.deepEqual(
      commitEvidence.map(
        (item: { url: string }) => item.url.split("/").pop(),
      ),
      [
        recentCommitSha,
        timelineCommitSha,
        mergedCommitSha,
        referencedCommitSha,
      ],
    );

    const referencedEvidence = commitEvidence.find(
      (item: { url: string }) => item.url.endsWith(referencedCommitSha),
    );
    assert.ok(referencedEvidence);
    assert.match(referencedEvidence.excerpt, /Handle the reported crash/);
    assert.match(
      referencedEvidence.label,
      lang === "en"
        ? /referenced only by issue body or comment; fix not confirmed/
        : /仅被 Issue 正文或评论引用，未确认修复/,
    );

    const commitLookups = requests
      .map((request) => request.url)
      .filter((url) =>
        /^https:\/\/api\.github\.com\/repos\/acme\/widget\/commits\/[a-f0-9]{40}$/.test(
          url,
        ),
      );
    assert.deepEqual(commitLookups, [
      "https://api.github.com/repos/acme/widget/commits/" +
        referencedCommitSha,
      "https://api.github.com/repos/acme/widget/commits/" + missingCommitSha,
    ]);
    assert.ok(
      requests.every(
        (request) =>
          !request.url.includes(foreignCommitSha) &&
          !request.url.includes(
            "/commits/" + referencedCommitSha + "/check-runs",
          ) &&
          !request.url.includes(
            "/commits/" + referencedCommitSha + "/status",
          ),
      ),
    );
    assert.match(
      output.collectionLimits.join("\n"),
      /GitHub HTTP 404: \/repos\/acme\/widget\/commits\/d{40}/,
    );
  }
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

test("prioritizes explicit Issue file paths over noisy generic terms", () => {
  const backend = "backend/internal/debate/neon_dojo.go";
  const frontend = "frontend/src/components/debate/FirstTurnPanel.vue";
  const noisy = "src/components/generic/CrashPanel.vue";
  const text = [
    "Backend path: `" + backend + ":42`",
    "Frontend path: (" + frontend + ").",
    "Ignore embedded https://example.test/" + backend,
    "Ignore longer src/" + backend,
    "Ignore Windows C:\\src\\" + backend.replaceAll("/", "\\"),
    "Ignore missing src/not-present.ts",
  ].join("\n");

  assert.deepEqual(
    rankIssueCodePaths(text, [noisy, frontend, backend], [
      "src",
      "components",
      "generic",
    ]),
    [backend, frontend, noisy],
  );
  assert.deepEqual(
    rankIssueCodePaths(text, [noisy, frontend, backend], ["generic"], 2),
    [backend, frontend],
  );
});

test("trusts only explicit complementary text paths from the repository tree", () => {
  const theme = "frontend/src/styles/theme.css";
  const readme = "README.md";
  const missing = "docs/theme.css";
  const text = [
    "`README.md` explains the theme contract.",
    "The override lives in `" + theme + "`.",
    "Standalone README.md is not a typed file reference.",
    "Ignore `NOT" + readme + "`, `" + missing + "`, and `" + theme + ".bak`.",
    "Ignore https://example.test/" + theme,
  ].join("\n");

  assert.deepEqual(
    rankIssueCodePaths(
      text,
      [],
      [],
      5,
      [readme, theme],
    ),
    [readme, theme],
  );
  assert.deepEqual(
    rankIssueCodePaths("Unmentioned theme notes", [], ["theme"], 5, [theme]),
    [],
  );
  assert.deepEqual(
    rankIssueCodePaths(
      Array.from({ length: 6 }, (_, index) => "`file-" + index + ".css`").join(
        " ",
      ),
      [],
      [],
      5,
      Array.from({ length: 6 }, (_, index) => "file-" + index + ".css"),
    ),
    Array.from({ length: 5 }, (_, index) => "file-" + index + ".css"),
  );
});

test("selects exact Issue identifiers and avoids weak explicit-file lines", () => {
  const issue = [
    "The crash reaches `collectDojoEvidence`.",
    "```go",
    "func FencedExample() { collectDojoEvidence() }",
    "```",
    "Location 231 is illustrative only.",
  ].join("\n");
  const source = [
    "package debate",
    "",
    'import { collectDojoEvidenceV2 } from "./dojo"',
    "func collectDojoEvidence() {",
    "  collectDojoEvidenceLater()",
    "}",
    "func callDojo() {",
    "  collectDojoEvidence()",
    "}",
    "from debate import collectDojoEvidence",
  ];

  assert.deepEqual(selectIssueCodeLines(issue, source, true, ["dojo"]), [3, 7]);
  assert.deepEqual(
    selectIssueCodeLines(
      "The issue only names `neon_dojo.go` and uses the word dojo.",
      source,
      true,
      ["dojo"],
    ),
    [],
  );
  assert.deepEqual(
    selectIssueCodeLines(
      "The quoted name `component` is generic; `collectDojoEvidence` is the anchor.",
      ["const component = 1;", "func collectDojoEvidence() {", "  component()", "}"],
      true,
      [],
    ),
    [1],
  );
});
