/**
 * Runs the Lighthouse CI audit against the built site.
 *
 * chrome-launcher treats WSL as Windows and builds its profile directory from
 * `TEMP`. Pointing `TEMP` at the real temp directory keeps that profile out of
 * the working tree; any junk directory created in the repo root is removed
 * after the run.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const isWslJunk = (entry) => /^C:.*lighthouse\./.test(entry);
const junkBefore = new Set(readdirSync(root).filter(isWslJunk));

const result = spawnSync("lhci", ["autorun"], {
  cwd: root,
  env: { ...process.env, TEMP: tmpdir(), TMP: tmpdir() },
  stdio: "inherit",
});

for (const entry of readdirSync(root).filter(isWslJunk)) {
  if (!junkBefore.has(entry)) {
    rmSync(join(root, entry), { force: true, recursive: true });
  }
}

process.exit(result.status ?? 1);
