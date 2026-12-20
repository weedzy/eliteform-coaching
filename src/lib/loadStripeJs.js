// Stripe.js doit être chargé depuis js.stripe.com (jamais empaqueté), en version Dahlia
// pour le formulaire de paiement intégré.
const STRIPE_JS_URL = "https://js.stripe.com/dahlia/stripe.js";

let loader = null;

export function loadStripeJs() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Le paiement n’est disponible que dans le navigateur."));
  }
  if (window.Stripe) return Promise.resolve(window.Stripe);
  if (loader) return loader;

  loader = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${STRIPE_JS_URL}"]`);
    const script = existing || document.createElement("script");
    script.addEventListener("load", () => {
      if (window.Stripe) resolve(window.Stripe);
      else reject(new Error("Le formulaire de paiement n’a pas pu être chargé."));
    });
    script.addEventListener("error", () => {
      reject(new Error("Le formulaire de paiement n’a pas pu être chargé."));
    });
    if (!existing) {
      script.src = STRIPE_JS_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return loader;
}