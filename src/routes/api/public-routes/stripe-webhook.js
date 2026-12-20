import { createFileRoute } from "@tanstack/react-router";
import { finalizeCheckout, revokeForCharge, syncSubscription } from "@/lib/fulfillment.server";
import { getWebhookSecret, verifyStripeSignature } from "@/lib/stripe.server";

// Stripe n'a pas de session Base44 : la signature de la requête est la preuve d'identité.
export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const secret = getWebhookSecret();
        if (!secret) {
          console.error("STRIPE_WEBHOOK_SECRET absent : événement ignoré.");
          return Response.json({ error: "webhook_not_configured" }, { status: 503 });
        }

        const payload = await request.text();
        const signature = request.headers.get("stripe-signature");
        if (!verifyStripeSignature(payload, signature, secret)) {
          return Response.json({ error: "invalid_signature" }, { status: 401 });
        }

        const event = (() => {
          try {
            return JSON.parse(payload);
          } catch {
            return null;
          }
        })();
        if (!event?.type) return Response.json({ received: true });

        const base44 = context.getBase44().asServiceRole;
        const object = event.data?.object ?? {};

        try {
          if (
            event.type === "checkout.session.completed" ||
            event.type === "checkout.session.async_payment_succeeded"
          ) {
            // Auto-test de la plateforme : ce n'est pas une commande client.
            if (object.metadata?.base44_test_checkout === "true") return Response.json({ received: true });
            if (object.payment_status !== "paid") return Response.json({ received: true });
            await finalizeCheckout(base44, object.id);
          } else if (
            event.type === "customer.subscription.updated" ||
            event.type === "customer.subscription.deleted"
          ) {
            await syncSubscription(base44, object);
          } else if (event.type === "charge.refunded") {
            // Remboursement : l'accès correspondant est retiré.
            await revokeForCharge(base44, object);
          }
        } catch (error) {
          console.error("Webhook Stripe", event.type, error?.message);
          return Response.json({ error: "fulfillment_failed" }, { status: 500 });
        }

        return Response.json({ received: true });
      },
    },
  },
});