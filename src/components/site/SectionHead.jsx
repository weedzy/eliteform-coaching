import { Link } from "@tanstack/react-router";

export default function SectionHead({ index, kicker, title, description, action, dark = false }) {
  return (
    <div className={`flex flex-col gap-6 border-t pt-6 md:flex-row md:items-end md:justify-between ${dark ? "border-paper/15" : "border-line"}`}>
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          {index ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-pulse">{index}</span>
          ) : null}
          <span className={`kicker ${dark ? "text-paper/50" : ""}`}>{kicker}</span>
        </div>
        <h2
          className={`mt-5 font-display text-[clamp(1.85rem,4.4vw,3.4rem)] uppercase leading-[0.94] tracking-[-0.01em] ${
            dark ? "text-paper" : "text-ink"
          }`}
        >
          {title}
        </h2>
        {description ? (
          <p className={`mt-5 max-w-xl text-[16px] leading-relaxed ${dark ? "text-paper/60" : "text-ink/60"}`}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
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