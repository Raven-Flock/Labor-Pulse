import { Link } from "@tanstack/react-router";
import {
  PRIVACY_TITLE,
  parseInline,
  parsePrivacy,
  type Inline,
} from "@/lib/labor/privacy-text";

function Runs({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((run: Inline, i) => {
        if (run.bold && run.text.includes("@")) {
          return (
            <a key={i} href={`mailto:${run.text}`} className="font-semibold text-action underline underline-offset-4">
              {run.text}
            </a>
          );
        }
        if (run.code) {
          return (
            <code key={i} className={run.bold ? "font-semibold" : undefined}>
              {run.text}
            </code>
          );
        }
        return run.bold ? <strong key={i}>{run.text}</strong> : <span key={i}>{run.text}</span>;
      })}
    </>
  );
}

export function PrivacyPage() {
  const blocks = parsePrivacy();
  return (
    <main className="mx-auto flex w-full max-w-[430px] flex-col gap-4 px-5 pb-16 pt-6">
      <Link
        to="/"
        className="inline-flex min-h-11 w-fit items-center rounded-full bg-surface px-4 text-[16px] font-semibold"
      >
        Back to Labor Pulse
      </Link>
      <h1 className="text-[28px] font-semibold tracking-tight">{PRIVACY_TITLE}</h1>
      {blocks.map((b, i) =>
        b.kind === "h2" ? (
          <h2
            key={i}
            className="mt-2 text-[13px] font-medium uppercase tracking-[0.12em] text-muted"
          >
            {b.text}
          </h2>
        ) : b.kind === "ul" ? (
          <ul key={i} className="flex list-disc flex-col gap-2 pl-5 text-[16px] leading-relaxed">
            {b.items.map((item, j) => (
              <li key={j}>
                <Runs text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className="text-[16px] leading-relaxed">
            <Runs text={b.text} />
          </p>
        ),
      )}
    </main>
  );
}
