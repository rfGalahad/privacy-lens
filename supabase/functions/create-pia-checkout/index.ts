import { createCheckout } from "../_shared/checkout.ts";
import { createPendingPayment, deletePendingPayment } from "../_shared/payments.ts";
import { cors } from "../_shared/cors.ts";
import { supabaseAdmin } from "../_shared/supabaseAdmin.ts";
import { getPlan } from "../_shared/plans.ts";
import { getSubscriberByAuthId } from "../_shared/subscribers.ts";
import {
  createPendingSubscription,
  deleteSubscription,
  hasActiveSubscription,
} from "../_shared/subscriptions.ts";

const PIA_SERVICE_ID = "d4442c6d-0b3b-4a38-bbe2-387d5890d4ca";
const DURATION_DAYS = { monthly: 30, annual: 365 } as const;

const allowedReturns = (Deno.env.get("APP_ORIGINS") ?? "")
  .split(",").map((o) => o.trim()).filter(Boolean);

function safeReturn(value: unknown): { baseUrl: string; path: string } {
  const fallback = { baseUrl: Deno.env.get("PIA_APP_ORIGIN")!, path: "/" };
  if (typeof value !== "string") return fallback;
  try {
    const url = new URL(value);
    if (!allowedReturns.includes(url.origin)) return fallback;
    return { baseUrl: url.origin, path: url.pathname };
  } catch {
    return fallback;
  }
}

Deno.serve(async (req) => {
  const headers = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });

  const fail = (error: string, status: number) =>
    Response.json({ error }, { status, headers });

  const token = req.headers.get("Authorization")?.replace(/^Bearer /i, "") ?? "";
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !user) return fail("Unauthorized", 401);

  try {
    const { plan, billing, returnTo } = await req.json();
    if (!["basic", "professional"].includes(plan) || !["monthly", "annual"].includes(billing)) {
      return fail("Invalid plan", 400);
    }
    const subscriber = await getSubscriberByAuthId(user.id);
    if (!subscriber) return fail("Please complete your profile first.", 404);

    // Block a second purchase while one is still active
    if (await hasActiveSubscription(subscriber.subscriber_id, PIA_SERVICE_ID)) {
      return fail("You already have an active subscription.", 409);
    }

    // Price comes from the database, never from the browser
    const planRow = await getPlan(
      PIA_SERVICE_ID,
      plan,
      DURATION_DAYS[billing as keyof typeof DURATION_DAYS],
    );

    const subscription = await createPendingSubscription({
      subscriber_id: subscriber.subscriber_id,
      service_id: PIA_SERVICE_ID,
      plan_id: planRow.plan_id,
    });

    try {
      const payment = await createPendingPayment(subscription.subscription_id, planRow.price);

      const label = `${plan[0].toUpperCase()}${plan.slice(1)} (${billing})`;
      const ret = safeReturn(returnTo);
      const checkout = await createCheckout({
        paymentId: payment.payment_id,
        amount: Number(planRow.price),
        customerName: `${subscriber.first_name} ${subscriber.last_name}`,
        email: subscriber.email,
        description: `PDG PIA - ${label}`,
        serviceName: "privacy_impact_assessment",
        returnTo: ret.path,
        baseUrl: ret.baseUrl,
      });
      return Response.json(checkout, { headers });
    } catch (err) {
      await deletePendingPayment(subscription.subscription_id);
      await deleteSubscription(subscription.subscription_id);
      throw err;
    }
  } catch (err) {
    console.error("[create_pia_checkout]", err);
    return fail("Could not start checkout. Please try again.", 500);
  }
});