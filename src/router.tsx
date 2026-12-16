import { createHashHistory, createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

/**
 * The relative-path build (`PAGES_BASE=./`, see scripts/build-relative.mjs) is
 * meant to run from any folder — e.g. inside itch.io's HTML5 iframe, whose URL
 * path is not ours to choose. There the URL path can't carry routing, so the
 * browser uses hash history and the app has one route ("/"). Every other
 * build (dev, Vercel, GitHub Pages under /Labor-Pulse/) keeps the default
 * path-based history, unchanged.
 */
const relativeBuild = import.meta.env.BASE_URL === "./";

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    ...(relativeBuild
      ? {
          basepath: "/",
          ...(typeof window !== "undefined" ? { history: createHashHistory() } : {}),
        }
      : {}),
  });
}
