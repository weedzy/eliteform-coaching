import {
  cancelSubscription,
  getCheckoutSession,
  getInvoice,
  getSubscription,
  mapSubscriptionStatus,
  periodEnd,
} from "@/lib/stripe.server";

const asArray = (res) => (Array.isArray(res) ? res : res?.items ?? []);
const CURRENCY = "eur";

// Crée l'accès une seule fois par paiement, uniquement quand Stripe a encaissé
// et que le montant correspond à la commande enregistrée côté serveur.
export async function finalizeCheckout(base44, checkoutId) {
  if (!checkoutId) return { status: "not_found" };

  const pending = asArray(
    await base44.entities.PendingCheckout.filter({ checkout_id: checkoutId }, { limit: 1 }),
  )[0];
  if (!pending) return { status: "not_found" };

  let session;
  try {
    session = await getCheckoutSession(checkoutId);
  } catch (error) {
    if (error?.status === 404) return { status: "not_found", kind: pending.kind };
    throw error;
  }

  if (session?.payment_status !== "paid") {
    return { status: session?.payment_status || "unpaid", kind: pending.kind };
  }

  const paidAmount = Number(session.amount_total);
  const paidCurrency = String(session.currency || "").toLowerCase();
  if (
    paidAmount !== Number(pending.amount_cents) ||
    paidCurrency !== String(pending.currency || CURRENCY).toLowerCase()
  ) {
    console.error("Paiement incohérent avec la commande", checkoutId, paidAmount, paidCurrency);
    return { status: "mismatch", kind: pending.kind };
  }

  if (pending.kind === "session") return finalizeSession(base44, pending, session);
  if (pending.kind === "coaching") return finalizeCoaching(base44, pending, session);
  return finalizeProgram(base44, pending, session);
}

async function finalizeProgram(base44, pending, session) {
  const existing = asArray(
    await base44.entities.ProgramPurchase.filter({ checkout_id: session.id }, { limit: 1 }),
  )[0];
  if (existing) return { status: "paid", kind: "program", order: existing };

  const order = await base44.entities.ProgramPurchase.create({
    program_id: pending.program_id,
    program_name: pending.program_name,
    amount: pending.amount_cents / 100,
    currency: pending.currency || CURRENCY,
    status: "paid",
    checkout_id: session.id,
    payment_id: session.payment_intent || "",
    payment_ref: session.payment_intent || "",
    buyer_user_id: pending.buyer_user_id,
    buyer_email: pending.buyer_email || "",
  });

  return { status: "paid", kind: "program", order };
}

async function finalizeSession(base44, pending, session) {
  let booking = null;
  try {
    booking = await base44.entities.Booking.get(pending.booking_id);
  } catch (error) {
    if (error?.status !== 404) throw error;
  }
  if (!booking) return { status: "not_found", kind: "session" };
  if (booking.payment_status === "paid") return { status: "paid", kind: "session", order: booking };

  const updated = await base44.entities.Booking.update(booking.id, {
    payment_status: "paid",
    checkout_id: session.id,
    payment_id: session.payment_intent || "",
  });

  return { status: "paid", kind: "session", order: updated };
}

async function finalizeCoaching(base44, pending, session) {
  let record = asArray(
    await base44.entities.CoachingSubscription.filter({ checkout_id: session.id }, { limit: 1 }),
  )[0];

  let subscription = null;
  if (session.subscription) {
    try {
      subscription = await getSubscription(session.subscription);
    } catch (error) {
      console.error("Abonnement illisible", session.subscription, error?.message);
    }
  }

  if (!record) {
    return {
      status: "paid",
      kind: "coaching",
      order: await base44.entities.CoachingSubscription.create({
        formula_id: pending.formula_id,
        formula_name: pending.program_name,
        amount: pending.amount_cents / 100,
        currency: pending.currency || CURRENCY,
        checkout_id: session.id,
        subscription_id: session.subscription || "",
        subscription_status: subscription ? mapSubscriptionStatus(subscription.status) : "active",
        paid_until: subscription ? periodEnd(subscription) : "",
        buyer_user_id: pending.buyer_user_id,
        buyer_email: pending.buyer_email || "",
      }),
    };
  }

  const patch = {};
  if (session.subscription && session.subscription !== record.subscription_id) {
    patch.subscription_id = session.subscription;
  }
  if (subscription) {
    const status = mapSubscriptionStatus(subscription.status);
    if (status && status !== record.subscription_status) patch.subscription_status = status;
    const until = periodEnd(subscription);
    if (until && until !== record.paid_until) patch.paid_until = until;
  }
  if (Object.keys(patch).length) {
    record = await base44.entities.CoachingSubscription.update(record.id, patch);
  }

  return { status: "paid", kind: "coaching", order: record };
}

// Remboursement intégral reçu par webhook : l'accès payé est retiré.
// Un remboursement partiel ne retire rien. Rejouer l'événement ne change rien de plus.
export async function revokeForCharge(base44, charge) {
  if (!charge || charge.refunded !== true) return { status: "partial" };
  const intent =
    typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id || "";
  if (!intent) return { status: "not_found" };

  const purchases = asArray(
    await base44.entities.ProgramPurchase.filter({ payment_id: intent }, { limit: 20 }),
  );
  for (const purchase of purchases) {
    if (purchase.status !== "paid") continue;
    await base44.entities.ProgramPurchase.update(purchase.id, {
      status: "cancelled",
      notes: [purchase.notes, `Remboursé le ${new Date().toISOString().slice(0, 10)}`]
        .filter(Boolean)
        .join(" · "),
    });
  }

  const bookings = asArray(await base44.entities.Booking.filter({ payment_id: intent }, { limit: 20 }));
  for (const booking of bookings) {
    if (booking.payment_status !== "paid") continue;
    await base44.entities.Booking.update(booking.id, {
      payment_status: "pending",
      status: "cancelled",
    });
  }

  // Abonnement de coaching : le prélèvement remboursé porte sur une facture,
  // qui désigne l'abonnement. L'accompagnement s'arrête et les prélèvements suivants aussi.
  const subscriptionId = await subscriptionForCharge(charge);
  let plans = 0;
  if (subscriptionId) {
    const records = asArray(
      await base44.entities.CoachingSubscription.filter({ subscription_id: subscriptionId }, { limit: 5 }),
    );
    for (const record of records) {
      if (record.subscription_status === "canceled") continue;
      try {
        await cancelSubscription(subscriptionId);
      } catch (error) {
        console.error("Résiliation Stripe impossible", subscriptionId, error?.message);
      }
      await base44.entities.CoachingSubscription.update(record.id, { subscription_status: "canceled" });
      plans += 1;
    }
  }

  return { status: "revoked", purchases: purchases.length, bookings: bookings.length, plans };
}

// Retrouve l'abonnement concerné par un remboursement, via la facture du prélèvement.
async function subscriptionForCharge(charge) {
  const invoiceId =
    typeof charge.invoice === "string" ? charge.invoice : charge.invoice?.id || "";
  if (!invoiceId) return "";
  try {
    const invoice = await getInvoice(invoiceId);
    return typeof invoice?.subscription === "string"
      ? invoice.subscription
      : invoice?.subscription?.id || "";
  } catch (error) {
    console.error("Facture illisible", invoiceId, error?.message);
    return "";
  }
}

// Renouvellements, pauses et résiliations reçus par webhook.
export async function syncSubscription(base44, subscription) {
  if (!subscription?.id) return null;
  const record = asArray(
    await base44.entities.CoachingSubscription.filter({ subscription_id: subscription.id }, { limit: 1 }),
  )[0];
  if (!record) return null;

  const patch = {};
  const status = mapSubscriptionStatus(subscription.status);
  if (status && status !== record.subscription_status) patch.subscription_status = status;
  const until = periodEnd(subscription);
  if (until && until !== record.paid_until) patch.paid_until = until;
  if (!Object.keys(patch).length) return record;

  return base44.entities.CoachingSubscription.update(record.id, patch);
}