import { createFileRoute } from "@tanstack/react-router";
import { NotFoundScreen } from "@/components/labor/NotFoundScreen";

// Catch-all: any address the app does not have shows the calm not-found screen.
// It is a real route (not the router's not-found fallback) on purpose: the page
// GitHub Pages serves for unknown addresses, 404.html, is this route prerendered
// (see vite.config.ts), so the browser hydrates exactly the HTML it was sent.
export const Route = createFileRoute("/$" )({ component: NotFoundScreen });
