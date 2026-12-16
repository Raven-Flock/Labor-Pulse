<p align="center">
  <img src="public/brand/logo-c.png" alt="Raven Flock" width="280" />
</p>

<p align="center"><strong>Raven Flock — Consider the ravens.</strong></p>

---

# Labor Pulse

A quiet labor companion from **Raven Flock**. Time the wave, breathe the peak, change position, and pack a hospital bag.

**Live:** [Open Labor Pulse](https://raven-flock.github.io/Labor-Pulse/) · [Studio](https://raven-flock.github.io/raven-flock/#labor-pulse) · [GitHub](https://github.com/Raven-Flock/Labor-Pulse)

Timing is a pattern guess. Dilation, water, bleeding, and baby movement matter more. Call your midwife or hospital if anything feels wrong. **Not a medical device.**

Logs stay on the phone. Nothing is sent unless you share a card.

```bash
npm install
npm run dev
```

**Relative-path build** (for itch.io's HTML5 upload, or any folder / base path):

```bash
npm run build:relative   # -> dist/client, index.html at the root, every URL relative
```

Zip the contents of `dist/client` (index.html at the zip root). This build uses hash history, so it does not depend on the URL path it is served from. The GitHub Pages deploy is unchanged and still builds with `PAGES_BASE=/Labor-Pulse/`.

**Download build** (a folder that opens by double-clicking `index.html`, i.e. from `file://`):

```bash
npm run build:download   # -> dist/client: index.html (JS inlined) + styles-*.css + brand/ + positions/ + icons
```

Browsers block external module scripts on `file://`, so this build inlines the single JS chunk into `index.html` and drops the web-app manifest. Keep the whole folder together.

---

Raven Flock — quiet tools.  
*Consider the ravens.* · A reminder you are not forgotten.
