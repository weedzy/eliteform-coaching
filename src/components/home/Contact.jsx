import { useState } from "react";
import SectionHead from "@/components/site/SectionHead";
import { sendContactMessage } from "@/lib/server-fns";
import { BRAND, OBJECTIVES } from "@/lib/site-data";

const EMPTY = { name: "", email: "", phone: "", goal: "", message: "" };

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
      setState("sent");
      setForm(EMPTY);
    } catch (err) {
      setState("error");
      setError(err?.message || "Le message n’a pas pu être envoyé. Réessayez ou écrivez-nous par email.");
    }
  };

  return (
    <section id="contact" className="bg-paper">
      <div className="shell py-20 md:py-28">
        <SectionHead
          index="09"
          kicker="Contact"
          title="Une question avant de commencer ?"
          description="Réponse sous 24 h ouvrées. Si vous préférez parler de vive voix, le bilan découverte de 30 minutes est offert."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="space-y-8">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Le studio</div>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{BRAND.studio}</p>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Email</div>
              <a
                href={`mailto:${BRAND.email}`}
                className="mt-2 block text-[15px] text-ink underline decoration-line underline-offset-4 transition-colors hover:text-pulse"
              >
                {BRAND.email}
              </a>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-steel">Horaires</div>
              <ul className="mt-2 space-y-1 text-[15px] text-ink/70">
                {BRAND.hours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-md border border-line bg-white p-6 md:p-8">
            {state === "sent" ? (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">Message envoyé</div>
                <p className="mt-4 text-[16px] leading-relaxed text-ink/70">
                  Merci. Votre message est bien arrivé — je vous réponds sous 24 h ouvrées, directement par email.
                </p>
                <button
                  type="button"
                  onClick={() => setState("idle")}
                  className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 underline underline-offset-4 hover:text-pulse"
                >
                  Écrire un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Nom</span>
                  <input
                    required
                    value={form.name}
                    onChange={setField("name")}
                    className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Email</span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={setField("email")}
                    className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Téléphone</span>
                  <input
                    value={form.phone}
                    onChange={setField("phone")}
                    className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
                  />
                </label>
                <label className="block">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Objectif</span>
                  <select
                    value={form.goal}
                    onChange={setField("goal")}
                    className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
                  >
                    <option value="">À définir ensemble</option>
                    {OBJECTIVES.map((objective) => (
                      <option key={objective.label} value={objective.label}>
                        {objective.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Message</span>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={setField("message")}
                    className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
                  />
                </label>
                {error ? <p className="text-[13px] text-destructive sm:col-span-2">{error}</p> : null}
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={state === "sending"}
                    className="w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse disabled:opacity-60 sm:w-auto sm:px-8"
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