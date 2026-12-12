import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rootPackage = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const packageName = "gh-triage-brief";
const packageVersion = rootPackage.version;
const packageFiles = [
  "LICENSE",
  "dist/triage.js",
  "docs/validation/closed-regression.md",
  "docs/validation/public-cases.md",
  "package.json",
  "README.es.md",
  "README.ja.md",
  "README.ko.md",
  "README.md",
  "README.pt-BR.md",
  "README.zh-CN.md",
  "README.zh-TW.md",
  "SECURITY.md",
];

if (typeof packageVersion !== "string" || packageVersion.length === 0) {
  throw Error("package.json version must be a non-empty string");
}

const repository =
  typeof rootPackage.repository === "string"
    ? rootPackage.repository.replace(/\.git$/, "")
    : undefined;

run(process.execPath, [join(root, "scripts", "build.mjs")], {
  cwd: root,
  message: "build the publishable CLI",
});

const temporaryRoot = mkdtempSync(join(tmpdir(), "maintainerkit-npm-"));

try {
  for (const file of packageFiles) {
    const sourcePath = join(root, file);
    const targetPath = join(temporaryRoot, file);

    if (!existsSync(sourcePath)) {
      throw Error(`Required package file is missing: ${file}`);
    }

    mkdirSync(dirname(targetPath), { recursive: true });
    copyFileSync(sourcePath, targetPath);
  }

  const npmPackage = {
    name: packageName,
    version: packageVersion,
    description: "Read-only GitHub issue and pull request triage CLI.",
    type: "module",
    license: rootPackage.license,
    engines: rootPackage.engines,
    repository,
    homepage: repository,
    bin: {
      [packageName]: "./dist/triage.js",
    },
    keywords: [
      "github",
      "issue",
      "pull-request",
      "triage",
      "maintainers",
      "cli",
    ],
    files: [
      "dist/triage.js",
      "README.md",
      "README.*.md",
      "docs/validation/public-cases.md",
      "docs/validation/closed-regression.md",
      "LICENSE",
      "SECURITY.md",
    ],
  };

  writeFileSync(
    join(temporaryRoot, "package.json"),
    `${JSON.stringify(npmPackage, null, 2)}\n`,
    "utf8",
  );

  const cliPath = join(temporaryRoot, "dist", "triage.js");
  const maintainerKitUsage = "       maintainerkit '<owner/repo#123 | GitHub Issue/PR URL>' [options]";
  const npmUsage = `       ${packageName} '<owner/repo#123 | GitHub Issue/PR URL>' [options]`;
  const cli = readFileSync(cliPath, "utf8");

  if (cli.split(maintainerKitUsage).length !== 2) {
    throw Error("Expected exactly one packaged CLI usage line to rename");
  }

  writeFileSync(cliPath, cli.replace(maintainerKitUsage, npmUsage), "utf8");

  const readmePath = join(temporaryRoot, "README.md");
  const readme = readFileSync(readmePath, "utf8");
  const sectionHeading = "## npm package vs release binary";

  if (!readme.includes(sectionHeading)) {
    const intro = "Turn a GitHub issue or pull request into a read-only triage brief";
    const introIndex = readme.indexOf(intro);

    if (introIndex === -1) {
      throw Error("Could not find README introduction for npm section");
    }

    const npmSection = `${sectionHeading}

Run the npm package with:

\`\`\`sh
npx --yes ${packageName}@${packageVersion} 'amannn/action-semantic-pull-request#295' --evidence-only --lang en
\`\`\`

The npm package is named \`${packageName}\`. The downloadable GitHub Release tarball keeps the binary name \`maintainerkit\`.

`;

    writeFileSync(
      readmePath,
      `${readme.slice(0, introIndex)}${npmSection}${readme.slice(introIndex)}`,
      "utf8",
    );
  }

  const npmExecPath = process.env.npm_execpath;
  if (!npmExecPath) {
    throw Error("npm_execpath is unavailable; run this command through npm");
  }

  run(
    process.execPath,
    [
      npmExecPath,
      "pack",
      "--ignore-scripts",
      "--pack-destination",
      root,
    ],
    {
      cwd: temporaryRoot,
      message: "create the npm tarball",
    },
  );

  const tarballPath = join(root, `${packageName}-${packageVersion}.tgz`);
  if (!existsSync(tarballPath)) {
    throw Error(`npm pack did not create ${tarballPath}`);
  }

  console.log(`Packed ${tarballPath}`);
} finally {
  const resolvedTemporaryRoot = resolve(temporaryRoot);
  const expectedParent = resolve(tmpdir());

  if (dirname(resolvedTemporaryRoot) !== expectedParent) {
    throw Error(`Refusing to remove unexpected temporary path: ${resolvedTemporaryRoot}`);
  }

  rmSync(resolvedTemporaryRoot, { recursive: true, force: true });
}

function run(command, args, options) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    encoding: "utf8",
    stdio: "inherit",
  });

  if (result.error) {
    throw new Error(`Failed to ${options.message}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`Failed to ${options.message}: exit status ${result.status}`);
  }
}
