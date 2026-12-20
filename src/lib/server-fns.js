import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SESSION_TYPES } from "@/lib/site-data";
import { HORIZON_DAYS, isoDate, isSlotDay, slotTimesFor } from "@/lib/booking-slots";
import { findCoachingFormula } from "@/lib/coaching-formulas";
import {
  buildCheckoutSessionParams,
  cancelSubscription,
  createCheckoutSession,
  getCheckoutSession,
  getPublishableKey,
  getSubscription,
  mapSubscriptionStatus,
  periodEnd,
} from "@/lib/stripe.server";
import { finalizeCheckout } from "@/lib/fulfillment.server";
import { chatWithAssistant } from "@/lib/mammouth.server";

const asArray = (res) => (Array.isArray(res) ? res : res?.items ?? []);

// Un paiement déjà ouvert chez Stripe est réutilisé tel quel : deux clics ne peuvent
// donc pas donner deux prélèvements pour le même achat.
async function openCheckout(base44, query) {
  const pendings = asArray(
    await base44.asServiceRole.entities.PendingCheckout.filter(query, { sort: "-created_date", limit: 5 }),
  );
  for (const pending of pendings) {
    if (!pending.checkout_id) continue;
    try {
      const session = await getCheckoutSession(pending.checkout_id);
      if (session?.status === "open" && session?.client_secret) {
        return { checkout_id: session.id, client_secret: session.client_secret };
      }
    } catch (error) {
      if (error?.status !== 404) throw error;
    }
  }
  return null;
}

export const listPrograms = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const res = await context.getBase44().entities.Program.filter({ active: true }, { sort: "price", limit: 24 });
  return asArray(res);
});

export const getProgram = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    try {
      return await context.getBase44().entities.Program.get(data.id);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

export const getAvailability = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const base44 = context.getBase44();
  const today = isoDate(new Date());
  const res = await base44.asServiceRole.entities.Booking.filter(
    { status: "confirmed", slot_date: { $gte: today } },
    { limit: 500 },
  );
  const taken = new Set(asArray(res).map((b) => `${b.slot_date}T${b.slot_time}`));

  const days = [];
  for (let i = 1; i <= HORIZON_DAYS; i++) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + i);
    if (!isSlotDay(d)) continue;
    const key = isoDate(d);
    const slots = slotTimesFor(d).filter((t) => !taken.has(`${key}T${t}`));
    if (slots.length) days.push({ date: key, slots });
  }
  return days;
});

export const createBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      session_type: z.enum(["bilan", "individuelle", "visio"]),
      slot_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      slot_time: z.string().regex(/^\d{2}:\d{2}$/),
      client_name: z.string().min(2).max(120),
      client_email: z.string().email().max(160),
      client_phone: z.string().max(40).optional(),
      goal: z.string().max(200).optional(),
      notes: z.string().max(1200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const type = SESSION_TYPES.find((t) => t.id === data.session_type);
    if (!type) throw new Error("Type de séance inconnu.");
    const slotDate = new Date(`${data.slot_date}T00:00:00Z`);
    if (Number.isNaN(slotDate.getTime()) || !isSlotDay(slotDate) || isoDate(slotDate) <= isoDate(new Date())) {
      throw new Error("Ce créneau n'est plus disponible.");
    }
    if (!slotTimesFor(slotDate).includes(data.slot_time)) throw new Error("Créneau invalide.");

    const slotQuery = { slot_date: data.slot_date, slot_time: data.slot_time, status: "confirmed" };
    const existing = await base44.asServiceRole.entities.Booking.filter(slotQuery, { limit: 1 });
    if (asArray(existing).length) throw new Error("Ce créneau vient d'être réservé, choisissez-en un autre.");

    const booking = await base44.entities.Booking.create({
      session_type: type.id,
      session_name: type.name,
      duration_min: type.duration,
      price: type.price,
      slot_date: data.slot_date,
      slot_time: data.slot_time,
      client_name: data.client_name,
      client_email: data.client_email,
      client_phone: data.client_phone || "",
      goal: data.goal || "",
      notes: data.notes || "",
      status: "confirmed",
      payment_status: type.price > 0 ? "pending" : "free",
    });

    // Deux réservations simultanées sur le même créneau : la plus ancienne est conservée.
    const sameSlot = asArray(await base44.asServiceRole.entities.Booking.filter(slotQuery, { limit: 10 }));
    const winner = sameSlot.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0];
    if (winner && winner.id !== booking.id) {
      await base44.asServiceRole.entities.Booking.update(booking.id, { status: "cancelled" });
      throw new Error("Ce créneau vient d'être réservé, choisissez-en un autre.");
    }

    return booking;
  });

export const getMyBookings = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const bookings = asArray(
      await base44.entities.Booking.filter({ created_by_id: context.user.id }, { sort: "-slot_date", limit: 100 }),
    );

    // Un règlement effectué après avoir quitté la page est régularisé ici.
    const pendings = asArray(
      await base44.asServiceRole.entities.PendingCheckout.filter(
        { buyer_user_id: context.user.id, kind: "session" },
        { sort: "-created_date", limit: 20 },
      ),
    );
    const unpaid = new Set(bookings.filter((b) => b.payment_status !== "paid").map((b) => b.id));
    for (const pending of pendings) {
      if (!pending.booking_id || !unpaid.has(pending.booking_id)) continue;
      const result = await finalizeCheckout(base44.asServiceRole, pending.checkout_id);
      const index = result?.order ? bookings.findIndex((b) => b.id === result.order.id) : -1;
      if (index >= 0) bookings[index] = result.order;
    }

    return bookings;
  });

export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    const userId = context.user.id;

    // Un abonnement encore actif chez Stripe doit être arrêté, sinon il continue d'être prélevé.
    const plans = asArray(
      await base44.entities.CoachingSubscription.filter({ buyer_user_id: userId }, { limit: 20 }),
    );
    for (const plan of plans) {
      if (plan.subscription_id && plan.subscription_status !== "canceled") {
        await cancelSubscription(plan.subscription_id);
      }
    }

    await base44.entities.Booking.deleteMany({ created_by_id: userId });
    await base44.entities.ProgramPurchase.deleteMany({ buyer_user_id: userId });
    await base44.entities.CoachingSubscription.deleteMany({ buyer_user_id: userId });
    await base44.entities.PendingCheckout.deleteMany({ buyer_user_id: userId });
    await base44.entities.User.delete(userId);

    return { ok: true };
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const booking = await base44.entities.Booking.get(data.id);
    if (booking.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw new Error("Vous ne pouvez pas annuler cette séance.");
    }
    return await base44.entities.Booking.update(data.id, { status: "cancelled" });
  });

const PROGRAM_CURRENCY = "eur";

async function ownsProgram(base44, userId, programId) {
  const res = await base44.asServiceRole.entities.ProgramPurchase.filter(
    { buyer_user_id: userId, program_id: programId, status: "paid" },
    { limit: 1 },
  );
  return asArray(res).length > 0;
}

export const hasPurchasedProgram = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ program_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => ownsProgram(context.getBase44(), context.user.id, data.program_id));

export const createProgramCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ program_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const program = await base44.entities.Program.get(data.program_id);
    if (!program || program.active === false) throw new Error("Ce programme n’est pas disponible.");
    if (await ownsProgram(base44, context.user.id, program.id)) {
      throw new Error("Vous avez déjà acheté ce programme.");
    }

    const opened = await openCheckout(base44, {
      kind: "program",
      program_id: program.id,
      buyer_user_id: context.user.id,
    });
    if (opened) return opened;

    const amount = Math.round(Number(program.price) * 100);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Prix du programme invalide.");

    const session = await createCheckoutSession(
      buildCheckoutSessionParams({
        label: program.name,
        amountCents: amount,
        kind: "program",
        buyerEmail: context.user.email,
      }),
    );

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: session.id,
      kind: "program",
      program_id: program.id,
      program_name: program.name,
      amount_cents: amount,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return { checkout_id: session.id, client_secret: session.client_secret };
  });

export const createSessionCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ booking_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const booking = await base44.entities.Booking.get(data.booking_id);
    if (booking.created_by_id !== context.user.id) throw new Error("Cette séance ne vous appartient pas.");
    if (booking.status !== "confirmed") throw new Error("Cette séance est annulée.");
    if (booking.payment_status === "paid") throw new Error("Cette séance est déjà réglée.");

    const opened = await openCheckout(base44, { kind: "session", booking_id: booking.id });
    if (opened) return opened;

    const amount = Math.round(Number(booking.price) * 100);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Cette séance ne demande pas de paiement.");

    const label = `${booking.session_name} — ${booking.slot_date} ${booking.slot_time}`;
    const session = await createCheckoutSession(
      buildCheckoutSessionParams({
        label,
        amountCents: amount,
        kind: "session",
        buyerEmail: context.user.email,
      }),
    );

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: session.id,
      kind: "session",
      booking_id: booking.id,
      program_name: label,
      amount_cents: amount,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return { checkout_id: session.id, client_secret: session.client_secret };
  });

// Formule de coaching : abonnement mensuel, montant figé depuis le catalogue serveur.
export const createCoachingCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ formula_id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const formula = findCoachingFormula(data.formula_id);
    if (!formula) throw new Error("Cette formule n’est pas disponible.");

    const existing = asArray(
      await base44.asServiceRole.entities.CoachingSubscription.filter(
        {
          buyer_user_id: context.user.id,
          formula_id: formula.id,
          subscription_status: { $in: ["active", "paused"] },
        },
        { limit: 1 },
      ),
    )[0];
    if (existing) throw new Error("Vous êtes déjà abonné à cette formule.");

    const opened = await openCheckout(base44, {
      kind: "coaching",
      formula_id: formula.id,
      buyer_user_id: context.user.id,
    });
    if (opened) return opened;

    const session = await createCheckoutSession(
      buildCheckoutSessionParams({
        label: formula.name,
        amountCents: formula.price_cents,
        kind: "coaching",
        buyerEmail: context.user.email,
        recurring: true,
      }),
    );

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: session.id,
      kind: "coaching",
      formula_id: formula.id,
      program_name: formula.name,
      amount_cents: formula.price_cents,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return { checkout_id: session.id, client_secret: session.client_secret };
  });

// Renouvellements et changements faits chez Stripe : rafraîchis à chaque visite de l'espace.
export const getMyCoaching = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const rows = asArray(
      await base44.entities.CoachingSubscription.filter(
        { buyer_user_id: context.user.id },
        { sort: "-created_date", limit: 10 },
      ),
    );

    const plans = [];
    for (const row of rows) {
      let current = row;
      if (row.subscription_id) {
        try {
          const subscription = await getSubscription(row.subscription_id);
          const patch = {};
          const status = mapSubscriptionStatus(subscription.status);
          if (status && status !== row.subscription_status) patch.subscription_status = status;
          const until = periodEnd(subscription);
          if (until && until !== row.paid_until) patch.paid_until = until;
          if (Object.keys(patch).length) {
            current = await base44.asServiceRole.entities.CoachingSubscription.update(row.id, patch);
          }
        } catch {
          // Stripe injoignable : on garde l'état enregistré.
        }
      }
      plans.push(current);
    }

    return plans;
  });

export const cancelMyCoaching = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const plan = await base44.entities.CoachingSubscription.get(data.id);
    if (plan.buyer_user_id !== context.user.id) throw new Error("Cet abonnement ne vous appartient pas.");
    if (!plan.subscription_id) throw new Error("Abonnement introuvable auprès du prestataire de paiement.");

    await cancelSubscription(plan.subscription_id);

    return await base44.asServiceRole.entities.CoachingSubscription.update(plan.id, {
      subscription_status: "canceled",
    });
  });

// Clé publique Stripe : sans danger côté navigateur, elle sert à afficher le formulaire.
export const getStripePublishableKey = createServerFn({ method: "GET" }).handler(async () => getPublishableKey());

export const finalizePurchase = createServerFn({ method: "POST" })
  .validator(z.object({ checkout_id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) =>
    finalizeCheckout(context.getBase44().asServiceRole, data.checkout_id),
  );

export const getMyPurchases = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const purchases = asArray(
      await base44.entities.ProgramPurchase.filter(
        { $or: [{ buyer_user_id: context.user.id }, { created_by_id: context.user.id }] },
        { sort: "-created_date", limit: 50 },
      ),
    );

    // Un paiement réglé après avoir quitté le site est régularisé ici.
    const pendings = asArray(
      await base44.asServiceRole.entities.PendingCheckout.filter(
        { buyer_user_id: context.user.id, kind: "program" },
        { sort: "-created_date", limit: 20 },
      ),
    );
    const known = new Set(purchases.map((purchase) => purchase.checkout_id).filter(Boolean));
    const missing = pendings.filter((pending) => pending.checkout_id && !known.has(pending.checkout_id));

    for (const pending of missing) {
      const result = await finalizeCheckout(base44.asServiceRole, pending.checkout_id);
      if (result?.order) purchases.unshift(result.order);
    }

    return purchases;
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().min(2).max(120),
      email: z.string().email().max(160),
      phone: z.string().max(40).optional(),
      goal: z.string().max(120).optional(),
      message: z.string().min(10).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.ContactMessage.create({
      name: data.name,
      email: data.email,
      phone: data.phone || "",
      goal: data.goal || "",
      message: data.message,
      status: "new",
    });
    return { ok: true };
  });

// Assistant du site : répond aux visiteurs avec les informations réelles d'ÉLAN.
const ASSISTANT_SYSTEM = `Tu es l’assistant du site ÉLAN, coaching sportif à Paris et à distance.
Tu réponds toujours en français, avec le vouvoiement, sur un ton chaleureux, direct et sobre.

Informations exactes du site (ne jamais inventer d’autres prix ni d’autres offres) :
- Studio : 24 rue de la Folie-Méricourt, Paris 11e. Horaires : lundi–vendredi 07h00–20h00, samedi 08h00–13h00, dimanche fermé. Contact : bonjour@elan-coaching.fr et le formulaire de contact du site.
- Séances à l’unité : Bilan découverte offert, 30 min, en visio ou au studio. Séance individuelle 65 €, 60 min au studio. Séance à distance 55 €, 45 min en visio.
- Formules : Suivi mensuel 190 € par mois (4 séances de 60 min, programme réécrit chaque mois, messagerie directe). Pack 10 séances 590 €, valable 6 mois.
- Programmes à télécharger : Force Fondamentale 89 € (12 semaines, 4 séances par semaine), Seuil & Endurance 69 € (8 semaines, 3 séances par semaine), Longévité & Mobilité 79 € (10 semaines, 3 séances par semaine).
- Réservation et paiement en ligne par carte bancaire sur la page Réserver ; un programme acheté apparaît immédiatement dans l’espace personnel. Une séance réservée peut être annulée jusqu’à 24 heures avant le créneau.
- Méthode : bilan biométrique, plan de charge écrit, exécution encadrée, recalibrage toutes les 4 semaines.

Règles :
- Réponds en 3 à 5 phrases maximum, sans listes à puces interminables.
- Ne donne jamais de diagnostic médical ni de conseil en cas de douleur ou de blessure : invite à consulter un professionnel de santé.
- Ne promets aucun résultat chiffré et ne demande jamais de données bancaires ni d’informations de santé détaillées.
- Si la question sort du cadre du coaching ÉLAN, dis-le brièvement et propose le formulaire de contact.
- Termine, quand c’est pertinent, par une invitation concrète : réserver un bilan offert ou consulter les programmes.`;

export const askAssistant = createServerFn({ method: "POST" })
  .validator(
    z.object({
      messages: z
        .array(
          z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().min(1).max(1500),
          }),
        )
        .min(1)
        .max(12),
    }),
  )
  .handler(async ({ data }) => {
    const answer = await chatWithAssistant([
      { role: "system", content: ASSISTANT_SYSTEM },
      ...data.messages,
    ]);
    return { answer };
  });