// Download build: a folder a buyer can unzip and open by double-clicking
// index.html (file://). Browsers refuse to load external module scripts and
// dynamic imports from file://, so this build:
//   1. builds one JS chunk (DOWNLOAD_BUILD=1, relative base ./),
//   2. inlines that chunk and the stylesheet into index.html (an inline module
//      script does run from file://),
//   3. drops the files that are no longer referenced (assets/, 404.html,
//      __grok/, modulepreload hints and the web-app manifest link).
// Images (brand/, positions/) stay as relative files, which load fine from file://.
// Routing uses hash history (see src/router.tsx), so the URL path never matters.
//
//   node scripts/build-download.mjs        # -> dist/client
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, readdirSync, statSync, renameSync } from "node:fs";
import { join } from "node:path";

const run = spawnSync("npx", ["vite", "build"], {
  stdio: "inherit",
  env: { ...process.env, PAGES_BASE: "./", DOWNLOAD_BUILD: "1", VITE_DOWNLOAD_BUILD: "1" },
});
if (run.status !== 0) process.exit(run.status ?? 1);

const out = "dist/client";
const htmlPath = join(out, "index.html");
let html = readFileSync(htmlPath, "utf8").replaceAll('"/./', '"./');

const fail = (m) => {
  console.error("download build failed: " + m);
  process.exit(1);
};

// Stylesheet: keep it as a file, but next to index.html. The bundle resolves its
// own stylesheet URL with new URL("styles-*.css", import.meta.url), and in an
// inline module import.meta.url is the page URL, so the file must sit at the root.
html = html.replace(
  /(<link rel="stylesheet" href=")\.\/assets\/(styles-[^"]+\.css)"/g,
  (_m, pre, name) => {
    renameSync(join(out, "assets", name), join(out, name));
    return pre + "./" + name + '"';
  },
);

// Module entry -> inline module script
const jsFiles = readdirSync(join(out, "assets")).filter((f) => f.endsWith(".js"));
if (jsFiles.length !== 1) fail("expected exactly one JS chunk, got " + jsFiles.join(", "));
const js = readFileSync(join(out, "assets", jsFiles[0]), "utf8");
if (/^import /m.test(js)) fail("chunk still has static imports");
const tag = /<script type="module" async="" src="\.\/assets\/[^"]+"><\/script>/;
if (!tag.test(html)) fail("module script tag not found in index.html");
html = html.replace(
  tag,
  () => '<script type="module">' + js.replaceAll("</script", "<\\/script") + "</script>",
);

// The dehydrated router state lists the entry script for the client to (re)insert;
// the entry is inline now, so an empty list stops a second, blocked fetch of ./assets/.
const manifestRe =
  /preloads:(\$R\[\d+\])=\["\.\/assets\/[^"]+"\],scripts:(\$R\[\d+\])=\[\$R\[\d+\]=\{attrs:\$R\[\d+\]=\{type:"module",async:!0,src:"\.\/assets\/[^"]+"\}\}\]/;
if (!manifestRe.test(html)) fail("dehydrated manifest not in the expected shape");
html = html.replace(manifestRe, (_m, a, b) => "preloads:" + a + "=[],scripts:" + b + "=[]");

// Hints that point at files we remove, and the manifest (not usable from file://)
html = html.replace(/<link rel="modulepreload"[^>]*\/>/g, "");
html = html.replace(/<link rel="manifest"[^>]*\/>/g, "");

if (/(?:href|src)="\.\/assets\//.test(html)) fail("index.html still references ./assets/");
writeFileSync(htmlPath, html);

for (const p of ["assets", "404.html", "__grok", "manifest.webmanifest"])
  rmSync(join(out, p), { recursive: true, force: true });

// Any root-absolute reference to our own files would break from file://.
const bad = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.html$/.test(name)) {
      const s = readFileSync(p, "utf8");
      for (const m of s.matchAll(/(?:href|src)\s*=\s*["'](\/[^/"'][^"']*)/g))
        bad.push(p + " -> " + m[1]);
    }
  }
};
walk(out);
if (bad.length) fail("root-absolute URLs remain:\n" + bad.join("\n"));
console.log("download build OK:", out, "(" + (html.length / 1024).toFixed(0) + " KB index.html)");
