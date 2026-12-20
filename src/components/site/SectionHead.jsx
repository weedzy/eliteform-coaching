import { Link } from "@tanstack/react-router";

export default function SectionHead({ index, kicker, title, description, action, dark = false }) {
  return (
    <div
      className={`flex flex-col gap-4 border-t pt-5 md:flex-row md:items-end md:justify-between md:gap-10 ${
        dark ? "border-paper/15" : "border-line"
      }`}
    >
      <div className="max-w-xl">
        <div className="flex items-center gap-3">
          {index ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-pulse">{index}</span>
          ) : null}
          <span className={`kicker ${dark ? "text-paper/50" : ""}`}>{kicker}</span>
        </div>
        <h2
          className={`mt-3 font-display text-[clamp(1.55rem,3.6vw,2.6rem)] uppercase leading-[0.96] tracking-[-0.01em] ${
            dark ? "text-paper" : "text-ink"
          }`}
        >
          {title}
        </h2>
      </div>
      {description || action ? (
        <div className="flex shrink-0 flex-col items-start gap-4 md:max-w-sm">
          {description ? (
            <p className={`text-[14px] leading-relaxed ${dark ? "text-paper/60" : "text-ink/60"}`}>{description}</p>
          ) : null}
          {action ? <div>{action}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

export function TextLink({ href, children }) {
  return (
    <Link
      to={href}
      className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70 transition-colors hover:text-pulse"
    >
      {children}
      <span className="transition-transform group-hover:translate-x-1">→</span>
    </Link>
  );
}