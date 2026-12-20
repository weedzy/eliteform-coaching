// Traduction en français clair des refus renvoyés par Stripe.
// L'acheteur doit comprendre pourquoi sa carte est refusée et quoi faire.

const BY_DECLINE_CODE = {
  insufficient_funds: "Le solde de votre carte est insuffisant. Essayez une autre carte.",
  do_not_honor: "Votre banque a refusé le paiement. Contactez-la ou utilisez une autre carte.",
  generic_decline: "Votre banque a refusé le paiement. Contactez-la ou utilisez une autre carte.",
  fraudulent:
    "Le paiement a été bloqué par la vérification anti-fraude. Utilisez une carte à votre nom, sans VPN, puis réessayez.",
  lost_card: "Cette carte a été déclarée perdue. Utilisez une autre carte.",
  stolen_card: "Cette carte a été déclarée volée. Utilisez une autre carte.",
  pickup_card: "Votre banque a bloqué cette carte. Contactez-la ou utilisez une autre carte.",
  card_not_supported: "Cette carte n’est pas acceptée pour ce paiement. Essayez une autre carte.",
  currency_not_supported: "Cette carte ne permet pas de payer en euros. Essayez une autre carte.",
  expired_card: "Votre carte est expirée. Utilisez une carte en cours de validité.",
  incorrect_cvc:
    "Le code de sécurité (les 3 chiffres au dos de la carte) est incorrect. Vérifiez-le et réessayez.",
  incorrect_number: "Le numéro de carte est incomplet ou incorrect. Vérifiez-le et réessayez.",
  incorrect_zip: "Le code postal saisi ne correspond pas à celui de votre carte.",
  incorrect_address: "L’adresse saisie ne correspond pas à celle de votre carte.",
  processing_error: "Une erreur technique est survenue pendant le paiement. Réessayez dans un instant.",
  try_again_later: "Votre banque n’a pas pu répondre. Réessayez dans quelques instants.",
  authentication_required:
    "Votre banque demande une validation supplémentaire. Réessayez et confirmez le paiement dans votre application bancaire.",
  withdrawal_count_limit_exceeded:
    "Votre banque limite les paiements sur cette carte. Contactez-la ou utilisez une autre carte.",
};

const BY_CODE = {
  card_declined: "Votre banque a refusé le paiement. Contactez-la ou utilisez une autre carte.",
  expired_card: BY_DECLINE_CODE.expired_card,
  incorrect_cvc: BY_DECLINE_CODE.incorrect_cvc,
  incorrect_number: BY_DECLINE_CODE.incorrect_number,
  card_error: "Les informations de votre carte sont incomplètes. Vérifiez-les et réessayez.",
  resource_missing: "Le paiement n’a pas pu être retrouvé. Rechargez la page et réessayez.",
  rate_limit: "Trop de tentatives en peu de temps. Patientez un instant puis réessayez.",
  api_connection_error: "La connexion au service de paiement a échoué. Réessayez dans un instant.",
  idempotency_error: "Le paiement a déjà été initié. Rechargez la page avant de réessayer.",
  processing_error: BY_DECLINE_CODE.processing_error,
};

// Marqueurs d'un message resté en anglais (Stripe répond dans la langue du compte).
const ENGLISH_HINTS =
  /\b(declined|card|expired|insufficient|incorrect|invalid|required|failed|failure|error|payment|try again|decline|security code|postal|number|customer|bank)\b/i;

const FALLBACK =
  "Le paiement n’a pas abouti. Vérifiez les informations de votre carte et réessayez.";

export function paymentErrorMessage(error, fallback = FALLBACK) {
  if (!error) return fallback;
  const message = typeof error === "string" ? error : String(error.message || "");
  const code = String(error?.code || "").toLowerCase();
  const declineCode = String(error?.decline_code || "").toLowerCase();

  if (BY_DECLINE_CODE[declineCode]) return BY_DECLINE_CODE[declineCode];
  if (BY_CODE[code]) return BY_CODE[code];

  // Message déjà rédigé en français : on le conserve tel quel.
  if (message && !ENGLISH_HINTS.test(message)) return message;

  const lower = message.toLowerCase();
  if (lower.includes("insufficient")) return BY_DECLINE_CODE.insufficient_funds;
  if (lower.includes("fraud")) return BY_DECLINE_CODE.fraudulent;
  if (lower.includes("expired")) return BY_DECLINE_CODE.expired_card;
  if (lower.includes("cvc") || lower.includes("security code")) return BY_DECLINE_CODE.incorrect_cvc;
  if (lower.includes("postal")) return BY_DECLINE_CODE.incorrect_zip;
  if (lower.includes("declin")) return BY_CODE.card_declined;

  return fallback;
}