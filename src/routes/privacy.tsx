import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/labor/PrivacyPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy · Labor Pulse" },
      {
        name: "description",
        content: "What Labor Pulse stores, where it stays, and which other services the app contacts.",
      },
    ],
  }),
  component: PrivacyPage,
});
