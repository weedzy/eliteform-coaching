import { Check } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { COACHING_FORMULAS, formatEuros } from "@/lib/coaching-formulas";

export default function FormulaDetails({ open, onOpenChange, onSelect }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto border-line bg-card">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold uppercase leading-tight text-ink">
            Le détail des formules
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-steel">
            Ce que chaque formule comprend, chaque mois.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {COACHING_FORMULAS.map((formula) => (
            <div key={formula.id} className="flex flex-col rounded-lg border border-line bg-paper p-4">
              <div className="font-heading text-[15px] font-bold uppercase tracking-[0.08em] text-ink">
                {formula.name.replace("Formule ", "")}
              </div>
              <div className="mt-1 font-heading text-base font-bold text-pulse">
                {formatEuros(formula.price_cents)}
                <span className="text-xs font-normal text-steel"> /mois</span>
              </div>
              <ul className="mt-3 flex-1 space-y-1.5">
                {formula.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-ink/75">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pulse" strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onSelect(formula)}
                className="mt-3 w-full rounded-md border border-pulse px-3 py-2.5 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-pulse transition-colors hover:bg-pulse hover:text-white"
              >
                Choisir
              </button>
            </div>
          ))}
        </div>

        <p className="font-heading text-[10px] font-bold uppercase tracking-[0.2em] text-steel">
          Abonnement mensuel, résiliable à tout moment
        </p>
      </DialogContent>
    </Dialog>
  );
}