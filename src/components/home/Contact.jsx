import { useState } from "react";
import SectionHead from "@/components/site/SectionHead";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sendContactMessage } from "@/lib/server-fns";
import { BRAND, OBJECTIVES } from "@/lib/site-data";

const EMPTY = { name: "", email: "", phone: "", goal: "", message: "" };

const FIELD =
  "mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none transition-colors focus:border-pulse";

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const setField = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setState("sending");
    try {
      await sendContactMessage({
        data: {
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          goal: form.goal || undefined,
          message: form.message,
        },
      });
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18645981728/8rczCJX3vtAdEKC0jLtF" });
      }
      setState("sent");
      setForm(EMPTY);
    } catch (err) {
      setState("error");
      setError(err?.message || "Le message n’a pas pu être envoyé. Réessayez ou écrivez-nous par email.");
    }
  };

  return (
    <section id="contact" className="bg-paper">
      <div className="shell section-pad">
        <SectionHead
          index="09"
          kicker="Contact"
          title="Une question avant de commencer ?"
          description="Réponse sous 24 h ouvrées. Si vous préférez parler de vive voix, le bilan découverte de 30 minutes est offert."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-10">
          <dl className="grid gap-4 self-start sm:grid-cols-3 lg:grid-cols-1">
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Le studio</dt>
              <dd className="mt-1 text-[14px] leading-relaxed text-ink/70">{BRAND.studio}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex min-h-[44px] items-center text-[14px] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-pulse"
                >
                  {BRAND.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Horaires</dt>
              <dd className="mt-1 space-y-0.5 text-[14px] leading-snug text-ink/70">
                {BRAND.hours.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          <div className="rounded-md border border-line bg-card p-5 md:p-6">
            {state === "sent" ? (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">Message envoyé</div>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                  Merci. Votre message est bien arrivé — je vous réponds sous 24 h ouvrées, directement par email.
                </p>
                <button
                  type="button"
                  onClick={() => setState("idle")}
                  className="mt-4 inline-flex min-h-[44px] items-center font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 underline underline-offset-4 hover:text-pulse"
                >
                  Écrire un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-3.5 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Nom</span>
                  <input required value={form.name} onChange={setField("name")} className={FIELD} />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Email</span>
                  <input required type="email" value={form.email} onChange={setField("email")} className={FIELD} />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Téléphone</span>
                  <input value={form.phone} onChange={setField("phone")} className={FIELD} />
                </label>
                <div className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Objectif</span>
                  <Select
                    value={form.goal || "none"}
                    onValueChange={(value) => setForm((prev) => ({ ...prev, goal: value === "none" ? "" : value }))}
                  >
                    <SelectTrigger className="mt-1 h-auto w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink focus:border-pulse focus:ring-0">
                      <SelectValue placeholder="À définir ensemble" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">À définir ensemble</SelectItem>
                      {OBJECTIVES.map((objective) => (
                        <SelectItem key={objective.label} value={objective.label}>
                          {objective.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <label className="block sm:col-span-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Message</span>
                  <textarea required rows={4} value={form.message} onChange={setField("message")} className={FIELD} />
                </label>
                {error ? <p className="text-[13px] text-destructive sm:col-span-2">{error}</p> : null}
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={state === "sending"}
                    className="min-h-[44px] w-full rounded-md bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white disabled:opacity-60 sm:w-auto sm:px-8"
                  >
                    {state === "sending" ? "Envoi…" : "Envoyer le message"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}