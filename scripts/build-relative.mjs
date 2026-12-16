// Relative-path static build: works from any folder or base path
// (itch.io HTML5 iframe, a USB stick, /some/other/dir/, ...).
//
//   node scripts/build-relative.mjs        # -> dist/client (index.html at root)
//
// Runs the normal prerendered static build with PAGES_BASE=./ and then fixes the
// root-absolute "/./assets/..." URLs that TanStack Start writes into index.html
// (they are "/" + base) so every URL in the output is document-relative.
// The GitHub Pages workflow is untouched and still builds with
// PAGES_BASE=/Labor-Pulse/.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const run = spawnSync("npx", ["vite", "build"], {
  stdio: "inherit",
  env: { ...process.env, PAGES_BASE: "./" },
});
if (run.status !== 0) process.exit(run.status ?? 1);

const out = "dist/client";
const htmlPath = join(out, "index.html");
const before = readFileSync(htmlPath, "utf8");
const after = before.replaceAll('"/./', '"./');
writeFileSync(htmlPath, after);
copyFileSync(htmlPath, join(out, "404.html"));

// Sanity check: no root-absolute references to our own files may remain.
const bad = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|css|webmanifest)$/.test(name)) {
      const s = readFileSync(p, "utf8");
      for (const m of s.matchAll(/(?:href|src|url\()\s*=?\s*["']?(\/[^/"')\s][^"')\s]*)/g))
        bad.push(p + " -> " + m[1]);
    }
  }
};
walk(out);
if (bad.length) {
  console.error("Root-absolute URLs remain:\n" + bad.join("\n"));
  process.exit(1);
}
console.log("relative build OK:", out);
