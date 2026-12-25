import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { publicAsset } from "@/lib/public-asset";
import appCss from "../styles.css?url";

const APP_NAME = "Labor Pulse";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "A quiet labor companion from Raven Flock. Time contractions, breathe the peak, and see when your timing matches your call rule.",
      },
      { name: "theme-color", content: "#0E1014" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: APP_NAME },
      { name: "mobile-web-app-capable", content: "yes" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: publicAsset("/favicon.svg") },
      { rel: "stylesheet", href: appCss },
      // The file:// download build has no web-app manifest (browsers won't load one from disk).
      ...(import.meta.env.VITE_DOWNLOAD_BUILD === "1"
        ? []
        : [{ rel: "manifest", href: publicAsset("/manifest.webmanifest") }]),
      { rel: "apple-touch-icon", href: publicAsset("/apple-touch-icon.png") },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        // GitHub Pages also serves the app at .../index.html. Show that address
        // as "/" before the app starts, so the address matches the page it sent
        // and the page hydrates cleanly (the router has no /index.html route).
        children: `(function(){var p=location.pathname;if(p===${JSON.stringify(
          import.meta.env.BASE_URL + "index.html",
        )})history.replaceState(null,"",p.slice(0,-10)+location.search+location.hash)})()`,
      },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <head>
        <HeadContent />
      </head>
      <body className="bg-bg text-fg">
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
