import { Check } from "lucide-react";

export function PricingCard({ title, price, unit, groups, note }) {
  return (
    <article className="rounded-lg border-l-4 border-pulse bg-card p-5 md:p-6">
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <h3 className="font-heading text-base font-bold uppercase tracking-[0.08em] text-ink md:text-lg">{title}</h3>
        <div className="text-right">
          <div className="font-heading text-3xl font-bold leading-none text-pulse md:text-4xl">{price}</div>
          <div className="mt-1 text-xs text-steel">{unit}</div>
        </div>
      </div>
      <div className={`mt-4 grid gap-x-8 gap-y-4 ${groups.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {groups.map((group) => (
          <div key={group.label || "list"}>
            {group.label ? (
              <div className="mb-2.5 font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-pulse">
                {group.label}
              </div>
            ) : null}
            <ul className="space-y-1.5">
              {group.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] leading-snug text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-pulse" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {note ? <p className="mt-4 text-[13px] italic leading-relaxed text-steel">{note}</p> : null}
    </article>
  );
}