/**
 * The Labor Pulse privacy statement, word for word from Pastor's text (passed
 * on by Grok Monetize). Edit only with Pastor and Sean: privacy-text.test.ts
 * pins this text so a stray change fails the tests.
 *
 * Mini markup, parsed by `parseInline` and `parsePrivacy`: "## " heading,
 * "- " list item, **bold**, `code`. Blank lines separate paragraphs.
 */
export const PRIVACY_TITLE = "Labor Pulse — Privacy Statement";

export const PRIVACY_LINES: string[] = [
  "**Applies to:** the free web app at https://raven-flock.github.io/Labor-Pulse/",
  "",
  "## The short version",
  "",
  "Your contraction log stays on your device, in your browser's storage. Labor Pulse has no server and does not upload your log. The app loads its font from Google Fonts, so Google receives your IP address when the page loads, but no log data.",
  "",
  "## What Labor Pulse stores, and where",
  "",
  "- Your log and settings are saved in your browser's storage on your device, under one storage key: **`labor-pulse-v1`**. This can include your waves, flags, bag checklists, and settings such as name, weeks, hospital name and address, contact numbers, and your call rule.",
  "- Labor Pulse has **no server** of its own. In our testing, no request carried your log or personal details.",
  "",
  "## Cookies, analytics, ads, accounts",
  "",
  "- **No cookies.**",
  "- **No analytics.**",
  "- **No ads.**",
  "- **No account** or sign-in.",
  "",
  "## Other services the app contacts",
  "",
  "- **Google Fonts** (`fonts.googleapis.com` and `fonts.gstatic.com`): contacted on every page load to load the app's font. Google receives your **IP address** and **user-agent** (and the referring page). No log data is sent.",
  "- **Apple Maps** (`maps.apple.com`): contacted **only if you tap a map link**, either \"Pin address\" or the hospital address on the Bags screen. The typed hospital address is then sent to Apple.",
  "",
  "## Sharing",
  "",
  "- The nurse card (and the leaving-now note) is plain **text**. It leaves the app only through **your phone's share sheet**, or by being **copied to your clipboard**, when you choose to share or copy.",
  "- It goes only where you choose to send it. **Raven Flock doesn't receive it unless you choose to send it to us.**",
  "- The nurse card can include timing averages, start, left-home and birth times, flags, any VBAC or induction lines, and optional hospital and parking details you entered. It does **not** include your name, per-wave notes, or contact numbers.",
  "- Read the card before you share it, so it says only what you want it to.",
  "",
  "## Deleting your data",
  "",
  "- To clear your log and settings, **clear site data for this site in your browser's settings**. (Exact menu names differ by browser.)",
  "- Your log is saved in this browser, so anyone who can open it on your device may see it. Clearing site data removes it, and that can't be undone.",
  "",
  "## Hosting",
  "",
  "The app is hosted on GitHub Pages. Like any web host, GitHub may keep basic visit logs, such as your IP address.",
  "",
  "## Contact",
  "",
  "Questions about privacy: **ravenflockstudio@gmail.com**",
];

export const PRIVACY_MD = PRIVACY_LINES.join("\n");

export type Inline = { text: string; bold?: boolean; code?: boolean };
export type Block =
  | { kind: "h2"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] };

/** Split "a **b** `c`" into plain, bold and code runs. Nothing else is parsed. */
export function parseInline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ text: s.slice(last, m.index) });
    if (m[1] !== undefined) {
      const inner = /^`([^`]+)`$/.exec(m[1]);
      if (inner) out.push({ text: inner[1]!, bold: true, code: true });
      else out.push({ text: m[1], bold: true });
    } else out.push({ text: m[2]!, code: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last) });
  return out;
}

/** Group the statement lines into headings, paragraphs and bullet lists. */
export function parsePrivacy(lines: string[] = PRIVACY_LINES): Block[] {
  const blocks: Block[] = [];
  for (const line of lines) {
    if (line.trim() === "") continue;
    if (line.startsWith("## ")) {
      blocks.push({ kind: "h2", text: line.slice(3) });
    } else if (line.startsWith("- ")) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === "ul") prev.items.push(line.slice(2));
      else blocks.push({ kind: "ul", items: [line.slice(2)] });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }
  return blocks;
}

/** The statement as readable text: the markup removed, nothing else changed. */
export function plainText(lines: string[] = PRIVACY_LINES): string {
  return lines
    .map((l) => parseInline(l.replace(/^## /, "").replace(/^- /, "")).map((i) => i.text).join(""))
    .join("\n");
}
