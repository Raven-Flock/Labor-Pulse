import { Link } from "@tanstack/react-router";

/** Shown for any address the app does not have. Calm, with a way home. */
export function NotFoundScreen() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col justify-center gap-4 px-6">
      <p className="text-[13px] uppercase tracking-[0.18em] text-action">Labor Pulse</p>
      <h1 className="text-[28px] font-semibold tracking-tight">We can’t find that page.</h1>
      <p className="text-[16px] leading-relaxed text-muted">
        Your log on this phone is not affected.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-2xl bg-action px-6 text-[16px] font-semibold text-action-fg"
      >
        Back to Labor Pulse
      </Link>
    </main>
  );
}
