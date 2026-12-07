// `npm run preview:a11y`: builds the site, copies axe-core into dist/ and serves it with `astro preview`,
// for the accessibility scan in docs/accessibility-checks.md. Extra arguments go to `astro preview`
// (for example `npm run preview:a11y -- --port 4400`).
//
// The copy of axe is deleted when this stops, so a later `npm run preview` doesn't serve it. It is a Node
// script rather than a one-line npm script because `cp` doesn't exist on Windows.
import { copyFileSync, rmSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const astro = join(root, "node_modules", "astro", "bin", "astro.mjs");

const built = spawnSync(process.execPath, [astro, "build"], { cwd: root, stdio: "inherit" });
if (built.status !== 0) process.exit(built.status ?? 1);

const axeCopy = join(root, "dist", "axe.min.js");
copyFileSync(join(root, "node_modules", "axe-core", "axe.min.js"), axeCopy);
// Runs on every way out below, since each ends in process.exit.
process.on("exit", () => rmSync(axeCopy, { force: true }));

// `--ignore-lock` keeps the preview in the foreground. Without it, Astro starts a detached background server
// when an AI agent runs it, which would keep serving after this script (and the axe copy) is gone.
const preview = spawn(process.execPath, [astro, "preview", "--ignore-lock", ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
});
// In a terminal, Ctrl+C reaches both processes. Pass stop signals on anyway, then wait for the preview to end.
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => preview.kill(signal));
preview.on("error", (error) => {
  console.error(`Could not start the preview: ${error.message}`);
  process.exit(1);
});
preview.on("exit", (code) => process.exit(code ?? 0));
