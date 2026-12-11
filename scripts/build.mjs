import {
  chmodSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

if (typeof stripTypeScriptTypes !== "function") {
  throw Error(
    "MaintainerKit packaging requires Node.js 24+ for node:module.stripTypeScriptTypes",
  );
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const outputPath = join(root, "dist", "triage.js");

if (packageJson.bin?.maintainerkit?.replace(/^\.\//, "") !== "dist/triage.js") {
  throw Error("package.json bin.maintainerkit must point to dist/triage.js");
}
if (!packageJson.files?.includes("dist/triage.js")) {
  throw Error("package.json files must allowlist dist/triage.js");
}

const sourcePath = join(root, "triage.ts");
const source = readFileSync(sourcePath, "utf8");
const javascript = stripTypeScriptTypes(source, { mode: "strip" });

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `#!/usr/bin/env node\n${javascript}`, "utf8");
chmodSync(outputPath, 0o755);

console.log(`Built ${relative(root, outputPath)} for maintainerkit@${packageJson.version}`);
