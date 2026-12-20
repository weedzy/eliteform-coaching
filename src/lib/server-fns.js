import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SESSION_TYPES } from "@/lib/site-data";
import { HORIZON_DAYS, isoDate, isSlotDay, slotTimesFor } from "@/lib/booking-slots";
import { findCoachingFormula } from "@/lib/coaching-formulas";

const asArray = (res) => (Array.isArray(res) ? res : res?.items ?? []);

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

    // Un abonnement encore actif chez PayPal doit être arrêté, sinon il continue d'être prélevé.
    const plans = asArray(
      await base44.entities.CoachingSubscription.filter({ buyer_user_id: userId }, { limit: 20 }),
    );
    for (const plan of plans) {
      if (plan.subscription_id && plan.subscription_status !== "canceled") {
        await base44.payments.cancelSubscription(plan.subscription_id);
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

// Règle la séance une seule fois par paiement, uniquement quand PayPal a encaissé.
async function finalizeSession(base44, pending, checkoutId) {
  let booking = null;
  try {
    booking = await base44.entities.Booking.get(pending.booking_id);
  } catch (error) {
    if (error?.status !== 404) throw error;
  }
  if (!booking) return { status: "not_found", kind: "session" };
  if (booking.payment_status === "paid") return { status: "paid", kind: "session", order: booking };

  const { items } = await base44.payments.listPurchases({ checkout_id: checkoutId });
  const purchase = items?.[0];
  if (purchase?.status !== "paid") return { status: purchase?.status ?? "not_found", kind: "session" };

  const updated = await base44.entities.Booking.update(booking.id, {
    payment_status: "paid",
    checkout_id: checkoutId,
    payment_id: purchase.payment_id || "",
  });

  return { status: "paid", kind: "session", order: updated };
}

// Abonnement : l'accès suit paid_until renvoyé par PayPal, jamais un calcul maison.
async function finalizeCoaching(base44, pending, checkoutId) {
  let record = asArray(
    await base44.entities.CoachingSubscription.filter({ checkout_id: checkoutId }, { limit: 1 }),
  )[0];

  const { items } = await base44.payments.listPurchases({ checkout_id: checkoutId });
  const purchase = items?.[0];

  if (!record) {
    if (purchase?.status !== "paid") return { status: purchase?.status ?? "not_found", kind: "coaching" };
    record = await base44.entities.CoachingSubscription.create({
      formula_id: pending.formula_id,
      formula_name: pending.program_name,
      amount: pending.amount_cents / 100,
      currency: pending.currency || PROGRAM_CURRENCY,
      checkout_id: checkoutId,
      subscription_id: purchase.subscription_id || "",
      subscription_status: purchase.subscription_status || "active",
      paid_until: purchase.paid_until || "",
      buyer_user_id: pending.buyer_user_id,
      buyer_email: pending.buyer_email || "",
    });
  }

  const patch = {};
  if (purchase?.subscription_id && purchase.subscription_id !== record.subscription_id) {
    patch.subscription_id = purchase.subscription_id;
  }
  if (purchase?.subscription_status && purchase.subscription_status !== record.subscription_status) {
    patch.subscription_status = purchase.subscription_status;
  }
  if (purchase?.paid_until && purchase.paid_until !== record.paid_until) {
    patch.paid_until = purchase.paid_until;
  }
  if (Object.keys(patch).length) {
    record = await base44.entities.CoachingSubscription.update(record.id, patch);
  }

  return { status: "paid", kind: "coaching", order: record };
}

// Crée la commande une seule fois par paiement, uniquement quand PayPal a encaissé.
async function finalizeCheckout(base44, checkoutId) {
  const pending = asArray(
    await base44.entities.PendingCheckout.filter({ checkout_id: checkoutId }, { limit: 1 }),
  )[0];
  if (!pending) return { status: "not_found" };
  if (pending.kind === "session") return finalizeSession(base44, pending, checkoutId);
  if (pending.kind === "coaching") return finalizeCoaching(base44, pending, checkoutId);

  const existing = asArray(
    await base44.entities.ProgramPurchase.filter({ checkout_id: checkoutId }, { limit: 1 }),
  )[0];
  if (existing) return { status: "paid", order: existing };

  const { items } = await base44.payments.listPurchases({ checkout_id: checkoutId });
  const purchase = items?.[0];
  if (purchase?.status !== "paid") return { status: purchase?.status ?? "not_found" };

  const order = await base44.entities.ProgramPurchase.create({
    program_id: pending.program_id,
    program_name: pending.program_name,
    amount: pending.amount_cents / 100,
    currency: pending.currency || PROGRAM_CURRENCY,
    status: "paid",
    checkout_id: checkoutId,
    payment_id: purchase.payment_id || "",
    payment_ref: purchase.payment_id || "",
    buyer_user_id: pending.buyer_user_id,
    buyer_email: pending.buyer_email || "",
  });

  return { status: "paid", order };
}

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

    const amount = Math.round(Number(program.price) * 100);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Prix du programme invalide.");

    const checkout = await base44.asServiceRole.payments.createCheckout({
      items: [{ name: program.name, amount, quantity: 1 }],
      currency: PROGRAM_CURRENCY,
      success_path: "/paiement-confirme",
      presentation: "redirect",
    });

    const checkoutId = checkout?.checkout_id || checkout?.id;
    if (!checkoutId) throw new Error("Le paiement n’a pas pu être ouvert.");

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: checkoutId,
      program_id: program.id,
      program_name: program.name,
      amount_cents: amount,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return checkout;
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

    const amount = Math.round(Number(booking.price) * 100);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("Cette séance ne demande pas de paiement.");

    const label = `${booking.session_name} — ${booking.slot_date} ${booking.slot_time}`;
    const checkout = await base44.asServiceRole.payments.createCheckout({
      items: [{ name: label, amount, quantity: 1 }],
      currency: PROGRAM_CURRENCY,
      success_path: "/paiement-confirme",
      presentation: "redirect",
    });

    const checkoutId = checkout?.checkout_id || checkout?.id;
    if (!checkoutId) throw new Error("Le paiement n’a pas pu être ouvert.");

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: checkoutId,
      kind: "session",
      booking_id: booking.id,
      program_name: label,
      amount_cents: amount,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return checkout;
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

    const checkout = await base44.asServiceRole.payments.createCheckout({
      items: [
        {
          name: formula.name,
          amount: formula.price_cents,
          quantity: 1,
          recurring: { frequency: "month" },
        },
      ],
      currency: PROGRAM_CURRENCY,
      success_path: "/paiement-confirme",
      presentation: "redirect",
    });

    const checkoutId = checkout?.checkout_id || checkout?.id;
    if (!checkoutId) throw new Error("Le paiement n’a pas pu être ouvert.");

    await base44.asServiceRole.entities.PendingCheckout.create({
      checkout_id: checkoutId,
      kind: "coaching",
      formula_id: formula.id,
      program_name: formula.name,
      amount_cents: formula.price_cents,
      currency: PROGRAM_CURRENCY,
      buyer_user_id: context.user.id,
      buyer_email: context.user.email || "",
    });

    return checkout;
  });

// Renouvellements et changements faits chez PayPal : rafraîchis à chaque visite de l'espace.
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
          const { items } = await base44.asServiceRole.payments.listPurchases({
            subscription_id: row.subscription_id,
          });
          const subscription = items?.[0];
          const patch = {};
          if (subscription?.subscription_status && subscription.subscription_status !== row.subscription_status) {
            patch.subscription_status = subscription.subscription_status;
          }
          if (subscription?.paid_until && subscription.paid_until !== row.paid_until) {
            patch.paid_until = subscription.paid_until;
          }
          if (Object.keys(patch).length) {
            current = await base44.asServiceRole.entities.CoachingSubscription.update(row.id, patch);
          }
        } catch {
          // PayPal injoignable : on garde l'état enregistré.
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

    await base44.asServiceRole.payments.cancelSubscription(plan.subscription_id);

    return await base44.asServiceRole.entities.CoachingSubscription.update(plan.id, {
      subscription_status: "canceled",
    });
  });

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