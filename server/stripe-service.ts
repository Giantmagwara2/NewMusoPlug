import Stripe from "stripe";
import { ENV } from "./_core/env";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error("STRIPE_SECRET_KEY environment variable not set");
    }
    stripeInstance = new Stripe(apiKey, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return stripeInstance;
}

// Payment intent creation for promotion packages
export async function createPromotionPackageCheckout(
  artistId: number,
  packageId: number,
  amount: number,
  packageName: string,
  successUrl: string,
  cancelUrl: string
) {
  const stripe = getStripe();

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: packageName,
              description: `Promotion package for artist ${artistId}`,
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: `artist_${artistId}_package_${packageId}`,
      metadata: {
        artistId: artistId.toString(),
        packageId: packageId.toString(),
        type: "promotion_package",
      },
    });

    return {
      sessionId: session.id,
      clientSecret:
        typeof session.payment_intent === "string"
          ? undefined
          : session.payment_intent?.client_secret,
      url: session.url,
    };
  } catch (error) {
    console.error("[Stripe] Failed to create checkout session:", error);
    throw error;
  }
}

// Campaign budget payment
export async function createCampaignBudgetCheckout(
  brandId: number,
  campaignId: number,
  amount: number,
  campaignName: string,
  successUrl: string,
  cancelUrl: string
) {
  const stripe = getStripe();

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Campaign Budget: ${campaignName}`,
              description: `Budget deposit for campaign ${campaignId}`,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: `brand_${brandId}_campaign_${campaignId}`,
      metadata: {
        brandId: brandId.toString(),
        campaignId: campaignId.toString(),
        type: "campaign_budget",
      },
    });

    return {
      sessionId: session.id,
      clientSecret:
        typeof session.payment_intent === "string"
          ? undefined
          : session.payment_intent?.client_secret,
      url: session.url,
    };
  } catch (error) {
    console.error("[Stripe] Failed to create campaign budget checkout:", error);
    throw error;
  }
}

// Create Stripe Connect account for artist
export async function createConnectAccount(
  artistId: number,
  email: string,
  artistName: string
) {
  const stripe = getStripe();

  try {
    const account = await stripe.accounts.create({
      type: "express",
      country: "US",
      email: email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      metadata: {
        artistId: artistId.toString(),
      },
    });

    return {
      accountId: account.id,
      chargesEnabled: account.charges_enabled,
      transfersEnabled: (account as any).transfers_enabled || false,
    };
  } catch (error) {
    console.error("[Stripe] Failed to create Connect account:", error);
    throw error;
  }
}

// Create transfer to artist from campaign budget
export async function createArtistPayout(
  stripeConnectAccountId: string,
  amount: number,
  campaignPayoutId: number,
  description: string
) {
  const stripe = getStripe();

  try {
    const transfer = await stripe.transfers.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: "usd",
      destination: stripeConnectAccountId,
      description: description,
      metadata: {
        campaignPayoutId: campaignPayoutId.toString(),
      },
    });

    return {
      transferId: transfer.id,
      status: (transfer as any).status || "pending",
      amount: transfer.amount / 100, // Convert back to dollars
    };
  } catch (error) {
    console.error("[Stripe] Failed to create artist payout:", error);
    throw error;
  }
}

// Retrieve payment intent details
export async function getPaymentIntent(paymentIntentId: string) {
  const stripe = getStripe();

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(
      paymentIntentId
    );
    return {
      id: paymentIntent.id,
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      clientSecret: paymentIntent.client_secret,
    };
  } catch (error) {
    console.error("[Stripe] Failed to retrieve payment intent:", error);
    throw error;
  }
}

// Refund a payment
export async function refundPayment(paymentIntentId: string, reason: string) {
  const stripe = getStripe();

  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      reason: reason as Stripe.RefundCreateParams.Reason,
    });

    return {
      refundId: refund.id,
      status: refund.status,
      amount: refund.amount / 100,
    };
  } catch (error) {
    console.error("[Stripe] Failed to refund payment:", error);
    throw error;
  }
}

// Verify webhook signature
export function verifyWebhookSignature(
  body: string,
  signature: string,
  secret: string
): Stripe.Event | null {
  const stripe = getStripe();

  try {
    const event = stripe.webhooks.constructEvent(body, signature, secret);
    return event;
  } catch (error) {
    console.error("[Stripe] Webhook signature verification failed:", error);
    return null;
  }
}
