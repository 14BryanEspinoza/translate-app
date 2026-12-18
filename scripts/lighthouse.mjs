/**
 * Runs the Lighthouse CI audit against the built site.
 *
 * chrome-launcher treats WSL as Windows and builds its profile directory from
 * `TEMP`. Pointing `TEMP` at the real temp directory and sweeping any junk
 * directory created in the repo root before and after the run keeps that
 * profile out of the working tree.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const isWslJunk = (entry) => /^C:.*lighthouse\./.test(entry);

function removeWslJunk() {
  for (const entry of readdirSync(root).filter(isWslJunk)) {
    rmSync(join(root, entry), { force: true, recursive: true });
  }
}

removeWslJunk();

const result = spawnSync("lhci", ["autorun"], {
  cwd: root,
  env: { ...process.env, TEMP: tmpdir(), TMP: tmpdir() },
  stdio: "inherit",
});

// Chrome can still be shutting down when lhci exits and recreate the profile
// directory, so sweep once more after it has had a moment to finish.
removeWslJunk();
await new Promise((resolveDelay) => setTimeout(resolveDelay, 500));
removeWslJunk();

process.exit(result.status ?? 1);
