import { execFileSync } from "node:child_process";
const prefix = execFileSync("git", ["rev-parse", "--show-prefix"], {
  encoding: "utf8",
}).trim();
const base = process.env.FORMAT_BASE || "HEAD";
const changed = execFileSync(
  "git",
  ["diff", "--name-only", "--diff-filter=ACMR", base],
  { encoding: "utf8" },
)
  .trim()
  .split("\n");
const untracked = execFileSync(
  "git",
  ["ls-files", "--others", "--exclude-standard"],
  { encoding: "utf8" },
)
  .trim()
  .split("\n");
const files = [...new Set([...changed, ...untracked])]
  .filter(Boolean)
  .filter((path) => !prefix || path.startsWith(prefix))
  .map((path) => (prefix ? path.slice(prefix.length) : path))
  .filter(
    (path) =>
      /\.(tsx?|[cm]?js|json|ya?ml|md|css)$/.test(path) &&
      !path.includes("package-lock.json"),
  );
if (files.length)
  execFileSync(
    "npx",
    [
      "prettier",
      process.argv.includes("--write") ? "--write" : "--check",
      "--ignore-unknown",
      ...files,
    ],
    { stdio: "inherit" },
  );
else process.stdout.write("No changed source files to format\n");
