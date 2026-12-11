import assert from "node:assert/strict";
import test from "node:test";
import { sameRepoPullIds } from "./triage.ts";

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
