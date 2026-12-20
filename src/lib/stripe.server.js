import { secrets } from "base44:runtime";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createHmac, timingSafeEqual } from "node:crypto";

const API_BASE = "https://api.stripe.com/v1";
// ui_mode "form" exige l'API Dahlia.
const API_VERSION = "2026-03-25.dahlia";
const CURRENCY = "eur";

const SHIPPING_COUNTRIES = [
  "AD", "AL", "AT", "AX", "BA", "BE", "BG", "BY", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FO",
  "FR", "GB", "GG", "GI", "GR", "HR", "HU", "IE", "IM", "IS", "IT", "JE", "LI", "LT", "LU", "LV",
  "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT", "RO", "RS", "RU", "SE", "SI", "SJ", "SK",
  "SM", "UA", "VA",
];

function secretKey() {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("Le paiement par carte n’est pas configuré.");
  return key;
}

export function getPublishableKey() {
  return secrets.get("STRIPE_PUBLISHABLE_KEY") || "";
}

export function getWebhookSecret() {
  return secrets.get("STRIPE_WEBHOOK_SECRET") || "";
}

// Adresse publique de l'application, posée par la plateforme sur chaque requête.
// Le retour après paiement doit pointer dessus, jamais sur l'adresse interne du serveur.
export function appOrigin() {
  const origin = String(getRequestHeader("Base44-Api-Url") || "").trim().replace(/\/+$/, "");
  if (!origin) {
    console.error("En-tête Base44-Api-Url absent : paiement interrompu avant création.");
    throw new Error("Le paiement n’a pas pu être ouvert. Réessayez dans un instant.");
  }
  return origin;
}

export const checkoutReturnUrl = () =>
  `${appOrigin()}/paiement-confirme?session_id={CHECKOUT_SESSION_ID}`;

export async function stripeRequest(path, { method = "POST", params, idempotencyKey } = {}) {
  const headers = {
    Authorization: `Bearer ${secretKey()}`,
    "Stripe-Version": API_VERSION,
  };
  let body;
  if (params) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = params.toString();
  }
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;

  const response = await fetch(`${API_BASE}${path}`, { method, headers, body });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || "Le prestataire de paiement a refusé la demande.";
    console.error("Stripe", path, response.status, message);
    throw Object.assign(new Error(message), { status: response.status });
  }
  return payload;
}

export const getCheckoutSession = (id) =>
  stripeRequest(`/checkout/sessions/${encodeURIComponent(id)}`, { method: "GET" });

export const getSubscription = (id) =>
  stripeRequest(`/subscriptions/${encodeURIComponent(id)}`, { method: "GET" });

export const getInvoice = (id) =>
  stripeRequest(`/invoices/${encodeURIComponent(id)}`, { method: "GET" });

export const cancelSubscription = (id) =>
  stripeRequest(`/subscriptions/${encodeURIComponent(id)}`, { method: "DELETE" });

export const createCheckoutSession = (params) =>
  stripeRequest("/checkout/sessions", { params, idempotencyKey: crypto.randomUUID() });

// Le montant et la devise viennent toujours du catalogue serveur : le client
// n'envoie qu'un identifiant d'offre.
export function buildCheckoutSessionParams({ label, amountCents, kind, buyerEmail, recurring = false }) {
  const params = new URLSearchParams();
  params.set("ui_mode", "form");
  params.set("mode", recurring ? "subscription" : "payment");
  // Obligatoire pour le formulaire de paiement intégré : sans elle Stripe refuse la session.
  params.set("return_url", checkoutReturnUrl());
  params.set("billing_address_collection", "required");
  params.set("phone_number_collection[enabled]", "false");
  params.set("automatic_tax[enabled]", "false");
  params.set("submit_type", "auto");
  params.set("integration_identifier", "custom_embedded_web_0001");
  SHIPPING_COUNTRIES.forEach((code, index) =>
    params.set(`shipping_address_collection[allowed_countries][${index}]`, code),
  );
  // `payment_method_collection` ne s'applique qu'aux abonnements.
  // La mémorisation de carte exige un client Stripe par acheteur : voir STRIPE_INTEGRATION_TODO.md.
  if (recurring) params.set("payment_method_collection", "always");

  params.set("line_items[0][price_data][currency]", CURRENCY);
  params.set("line_items[0][price_data][product_data][name]", label);
  params.set("line_items[0][price_data][unit_amount]", String(amountCents));
  if (recurring) params.set("line_items[0][price_data][recurring][interval]", "month");
  params.set("line_items[0][quantity]", "1");

  if (buyerEmail) params.set("customer_email", buyerEmail);

  const appId = secrets.get("BASE44_APP_ID") || "";
  if (appId) params.set("metadata[base44_app_id]", appId);
  params.set("metadata[base44_kind]", kind);
  if (appId && recurring) params.set("subscription_data[metadata][base44_app_id]", appId);

  return params;
}

export const periodEnd = (subscription) => {
  const end =
    subscription?.items?.data?.[0]?.current_period_end ?? subscription?.current_period_end ?? null;
  return end ? new Date(end * 1000).toISOString() : "";
};

export const mapSubscriptionStatus = (status) => {
  if (status === "active" || status === "trialing") return "active";
  if (status === "canceled" || status === "incomplete_expired") return "canceled";
  if (!status) return "";
  return "paused";
};

// Signature Stripe : HMAC-SHA256 de « timestamp.payload », comparaison à temps constant.
export function verifyStripeSignature(payload, header, secret, toleranceSeconds = 300) {
  if (!payload || !header || !secret) return false;
  let timestamp = null;
  const signatures = [];
  for (const part of header.split(",")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (name === "t") timestamp = value;
    else if (name === "v1") signatures.push(value);
  }
  if (!timestamp || !signatures.length) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const expectedBuffer = Buffer.from(expected, "utf8");
  return signatures.some((signature) => {
    const received = Buffer.from(signature, "utf8");
    return received.length === expectedBuffer.length && timingSafeEqual(received, expectedBuffer);
  });
}