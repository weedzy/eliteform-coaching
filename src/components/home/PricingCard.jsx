import { Check } from "lucide-react";

export function PricingCard({ title, price, unit, groups, note }) {
  return (
    <article className="rounded-lg border-l-4 border-red-600 bg-neutral-900 p-6 md:p-8">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
        <h3 className="font-heading text-lg font-bold uppercase tracking-[0.08em] text-white md:text-xl">{title}</h3>
        <div className="text-right">
          <div className="font-heading text-4xl font-bold leading-none text-red-600">{price}</div>
          <div className="mt-1 text-sm text-neutral-400">{unit}</div>
        </div>
      </div>
      <div className={`mt-6 grid gap-8 ${groups.length > 1 ? "md:grid-cols-2" : ""}`}>
        {groups.map((group) => (
          <div key={group.label || "list"}>
            {group.label ? (
              <div className="mb-4 font-heading text-[11px] font-bold uppercase tracking-[0.3em] text-red-600">
                {group.label}
              </div>
            ) : null}
            <ul className="space-y-3">
              {group.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] text-white">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-red-600" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {note ? <p className="mt-6 text-sm italic text-neutral-400">{note}</p> : null}
    </article>
  );
}