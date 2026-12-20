import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { createBooking, getAvailability } from "@/lib/server-fns";
import SessionPayment from "@/components/booking/SessionPayment";
import FormulaDetails from "@/components/home/FormulaDetails";
import FormulaCheckout from "@/components/home/FormulaCheckout";
import { SESSION_TYPES } from "@/lib/site-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatSlotDate, formatSlotDateShort } from "@/lib/booking-slots";

const STEPS = ["Type de séance", "Créneau", "Coordonnées"];

const GOALS = ["Perte de poids", "Prise de muscle", "Forme et bien-être", "Performance sportive"];

export default function BookingWizard({ initialType }) {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const [step, setStep] = useState(1);
  const [typeId, setTypeId] = useState(
    SESSION_TYPES.some((t) => t.id === initialType) ? initialType : "bilan"
  );
  const [days, setDays] = useState(null);
  const [activeDate, setActiveDate] = useState(null);
  const [slotTime, setSlotTime] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", goal: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(null);
  const [payLater, setPayLater] = useState(false);
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);

  const type = SESSION_TYPES.find((t) => t.id === typeId) || SESSION_TYPES[0];

  useEffect(() => {
    let alive = true;
    getAvailability()
      .then((list) => {
        if (!alive) return;
        setDays(list);
        setActiveDate(list[0]?.date ?? null);
      })
      .catch(() => alive && setDays([]));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.full_name || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

  const activeDay = days?.find((d) => d.date === activeDate) || null;

  const setField = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!activeDate || !slotTime) {
      setError("Choisissez un créneau avant de confirmer.");
      return;
    }
    setSaving(true);
    try {
      const booking = await createBooking({
        data: {
          session_type: type.id,
          slot_date: activeDate,
          slot_time: slotTime,
          client_name: form.name,
          client_email: form.email,
          client_phone: form.phone || undefined,
          goal: form.goal || undefined,
          notes: form.notes || undefined,
        },
      });
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18645981728/sa85CIbFwdAdEKC0jLtF" });
      }
      setConfirmed(booking);
    } catch (err) {
      setError(err?.message || "La réservation n’a pas abouti. Réessayez.");
      setSaving(false);
    }
  };

  if (confirmed && confirmed.payment_status === "pending" && !payLater) {
    return (
      <div className="rounded-md border border-line bg-card p-5 md:p-7">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">Dernière étape · règlement</div>
        <h2 className="mt-4 font-display text-2xl uppercase leading-tight text-ink md:text-3xl">
          {confirmed.session_name} · {confirmed.price} €
        </h2>
        <p className="mt-4 text-[16px] text-ink/70">
          {formatSlotDate(confirmed.slot_date)} à {confirmed.slot_time} · {confirmed.duration_min} min
        </p>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink/60">
          Votre créneau est réservé. Réglez la séance pour la confirmer définitivement.
        </p>
        <div className="mt-6 max-w-sm">
          <SessionPayment booking={confirmed} />
        </div>
        <button
          type="button"
          onClick={() => setPayLater(true)}
          className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 underline underline-offset-4 transition-colors hover:text-pulse"
        >
          Payer plus tard depuis mon espace
        </button>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="rounded-md border border-line bg-card p-5 md:p-7">
        <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">Séance confirmée</div>
        <h2 className="mt-4 font-display text-2xl uppercase leading-tight text-ink md:text-3xl">
          {confirmed.session_name}
        </h2>
        <p className="mt-4 text-[16px] text-ink/70">
          {formatSlotDate(confirmed.slot_date)} à {confirmed.slot_time} · {confirmed.duration_min} min ·{" "}
          {confirmed.price === 0 ? "offert" : `${confirmed.price} €`}
        </p>
        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink/60">
          Votre séance est enregistrée. Vous pouvez la consulter ou l’annuler à tout moment depuis votre espace.
        </p>
        {confirmed.payment_status === "pending" ? (
          <p className="mt-3 text-[14px] text-pulse">Règlement en attente — à régler depuis votre espace.</p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/compte"
            className="rounded-md bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
          >
            Voir mon espace
          </Link>
          <Link
            to="/"
            className="rounded-md border border-ink/20 px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-line bg-card">
      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        {STEPS.map((label, index) => {
          const number = index + 1;
          const active = step === number;
          return (
            <div key={label} className={`px-3 py-2.5 ${active ? "bg-mist/50" : ""}`}>
              <div className={`font-mono text-[9px] uppercase tracking-[0.2em] ${active ? "text-pulse" : "text-steel"}`}>
                0{number}
              </div>
              <div className={`mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] ${active ? "text-ink" : "text-steel"}`}>
                {label}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 md:p-6">
        {step === 1 ? (
          <div>
            <h2 className="font-display text-xl uppercase leading-tight text-ink">Quel type de séance ?</h2>
            <div className="mt-4 grid gap-2.5">
              <button
                type="button"
                onClick={() => setFormulasOpen(true)}
                className="flex items-start justify-between gap-4 rounded-sm border border-pulse/50 bg-mist/30 p-4 text-left transition-colors hover:border-pulse"
              >
                <span>
                  <span className="block font-display text-base uppercase text-ink">Coaching personnalisé</span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-ink/60">
                    Programme sur mesure et suivi mensuel, à distance.
                  </span>
                  <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
                    Abonnement mensuel · sans créneau
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-display text-base text-pulse">dès 150 €</span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-steel">
                    / mois
                  </span>
                </span>
              </button>
              {SESSION_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTypeId(item.id)}
                  className={`flex items-start justify-between gap-4 rounded-sm border p-4 text-left transition-colors ${
                    typeId === item.id ? "border-ink bg-mist/40" : "border-line hover:border-ink/30"
                  }`}
                >
                  <span>
                    <span className="block font-display text-base uppercase text-ink">{item.name}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-ink/60">{item.text}</span>
                    <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
                      {item.duration} min · {item.mode}
                    </span>
                  </span>
                  <span className="shrink-0 font-display text-base text-ink">
                    {item.price === 0 ? "Offert" : `${item.price} €`}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="mt-6 w-full rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white"
            >
              Choisir un créneau
            </button>
            <FormulaDetails
              open={formulasOpen}
              onOpenChange={setFormulasOpen}
              onSelect={(formula) => {
                setFormulasOpen(false);
                setSelectedFormula(formula);
              }}
            />
            <FormulaCheckout formula={selectedFormula} onClose={() => setSelectedFormula(null)} />
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h2 className="font-display text-xl uppercase leading-tight text-ink">Quand ?</h2>
            {days === null ? (
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-steel">
                Chargement des créneaux…
              </p>
            ) : days.length === 0 ? (
              <p className="mt-5 text-[15px] text-ink/60">
                Aucun créneau libre pour le moment. Écrivez-nous, on trouvera une solution.
              </p>
            ) : (
              <>
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {days.map((day) => (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => {
                        setActiveDate(day.date);
                        setSlotTime(null);
                      }}
                      className={`shrink-0 rounded-sm border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                        activeDate === day.date
                          ? "border-ink bg-ink text-paper"
                          : "border-line text-ink/70 hover:border-ink/30"
                      }`}
                    >
                      {formatSlotDateShort(day.date)}
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(activeDay?.slots || []).map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setSlotTime(time)}
                      className={`rounded-sm border py-3 font-mono text-[11px] tracking-[0.1em] transition-colors ${
                        slotTime === time
                          ? "border-pulse bg-pulse text-white"
                          : "border-line text-ink/80 hover:border-ink/30"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-md border border-ink/20 px-5 py-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
              >
                Retour
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                disabled={!slotTime}
                className="flex-1 rounded-md bg-ink px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-paper transition-colors hover:bg-pulse hover:text-white disabled:opacity-40"
              >
                Continuer
              </button>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <form onSubmit={submit}>
            <h2 className="font-display text-xl uppercase leading-tight text-ink">Vos coordonnées</h2>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
              {type.name} · {activeDate ? formatSlotDate(activeDate) : "—"} · {slotTime || "—"}
            </p>

            {!isAuthenticated && !isLoadingAuth ? (
              <div className="mt-5 rounded-sm border border-line bg-mist/40 p-4">
                <p className="text-[14px] leading-relaxed text-ink/70">
                  La confirmation demande un compte, pour retrouver votre séance et l’annuler si besoin.
                </p>
                <button
                  type="button"
                  onClick={() => navigateToLogin()}
                  className="mt-3 rounded-md bg-ink px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-pulse hover:text-white"
                >
                  Se connecter ou créer un compte
                </button>
              </div>
            ) : null}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Nom complet</span>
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
              <div className="block">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">Objectif principal</span>
                <Select
                  value={form.goal || "none"}
                  onValueChange={(value) => setForm((prev) => ({ ...prev, goal: value === "none" ? "" : value }))}
                >
                  <SelectTrigger className="mt-1 h-auto w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink focus:border-pulse focus:ring-0">
                    <SelectValue placeholder="À définir ensemble" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">À définir ensemble</SelectItem>
                    {GOALS.map((goal) => (
                      <SelectItem key={goal} value={goal}>
                        {goal}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <label className="mt-4 block">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-steel">
                Quelque chose à signaler ? (blessures, contraintes)
              </span>
              <textarea
                value={form.notes}
                onChange={setField("notes")}
                rows={3}
                className="mt-1 w-full rounded-sm border border-line bg-paper px-3 py-3 text-[15px] text-ink outline-none focus:border-pulse"
              />
            </label>

            {error ? <p className="mt-4 text-[13px] text-destructive">{error}</p> : null}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-md border border-ink/20 px-5 py-4 font-mono text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
              >
                Retour
              </button>
              <button
                type="submit"
                disabled={saving || !isAuthenticated || isLoadingAuth}
                className="flex-1 rounded-md bg-pulse px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white transition-colors hover:bg-ink hover:text-paper disabled:opacity-40"
              >
                {saving ? "Confirmation…" : "Confirmer la séance"}
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}