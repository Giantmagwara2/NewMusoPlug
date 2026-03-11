import Stripe from "stripe";
import * as db from "./db";

// Handle checkout session completed
export async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
) {
  const metadata = session.metadata;
  if (!metadata) return;

  const type = metadata.type;
  const amount = (session.amount_total || 0) / 100; // Convert from cents

  if (type === "promotion_package") {
    const artistId = parseInt(metadata.artistId);
    const packageId = parseInt(metadata.packageId);

    // Record transaction
    await db.createTransaction({
      artistId: artistId,
      amount: amount.toString(),
      status: "completed",
      paymentMethod: "stripe",
      transactionId: session.payment_intent?.toString(),
    });

    // Log analytics event
    await db.logAnalyticsEvent({ userId: artistId, eventType: "promotion_package_purchased" });

    console.log(
      `[Stripe] Promotion package purchased by artist ${artistId}: $${amount}`
    );
  } else if (type === "campaign_budget") {
    const brandId = parseInt(metadata.brandId);
    const campaignId = parseInt(metadata.campaignId);

    // Record transaction
    await db.createTransaction({
      artistId: brandId, // Using artistId field for brand (should be refactored)
      amount: amount.toString(),
      status: "completed",
      paymentMethod: "stripe",
      transactionId: session.payment_intent?.toString(),
    });

    // Log analytics event
    await db.logAnalyticsEvent({ userId: brandId, eventType: "campaign_budget_deposited" });

    console.log(
      `[Stripe] Campaign budget deposited by brand ${brandId}: $${amount}`
    );
  }
}

// Handle payment intent succeeded
export async function handlePaymentIntentSucceeded(
  paymentIntent: Stripe.PaymentIntent
) {
  console.log(
    `[Stripe] Payment intent succeeded: ${paymentIntent.id} - $${(paymentIntent.amount / 100).toFixed(2)}`
  );

  // Update any related transactions
  if (paymentIntent.metadata?.artistId) {
    const artistId = parseInt(paymentIntent.metadata.artistId);
    await db.logAnalyticsEvent({ userId: artistId, eventType: "payment_succeeded" });
  }
}

// Handle transfer paid (artist payout completed)
export async function handleTransferPaid(transfer: Stripe.Transfer) {
  const campaignPayoutId = transfer.metadata?.campaignPayoutId;
  if (!campaignPayoutId) return;

  // Update campaign payout status
  await db.updateCampaignPayout(parseInt(campaignPayoutId), {
    status: "completed",
    stripeTransferId: transfer.id,
  });

  console.log(
    `[Stripe] Transfer paid to artist: ${transfer.id} - $${(transfer.amount / 100).toFixed(2)}`
  );
}

// Handle transfer failed
export async function handleTransferFailed(transfer: Stripe.Transfer) {
  const campaignPayoutId = transfer.metadata?.campaignPayoutId;
  if (!campaignPayoutId) return;

  // Update campaign payout status
  await db.updateCampaignPayout(parseInt(campaignPayoutId), {
    status: "failed",
    stripeTransferId: transfer.id,
  });

  console.error(
    `[Stripe] Transfer failed: ${transfer.id}`
  );
}

// Handle payout paid (platform commission received)
export async function handlePayoutPaid(payout: Stripe.Payout) {
  console.log(
    `[Stripe] Platform payout received: ${payout.id} - $${(payout.amount / 100).toFixed(2)}`
  );

  // Log analytics event for platform revenue
  await db.logAnalyticsEvent({ userId: 0, eventType: "platform_payout_received" });
}

// Handle charge refunded
export async function handleChargeRefunded(charge: Stripe.Charge) {
  if (!charge.refunded) return;

  console.log(
    `[Stripe] Charge refunded: ${charge.id} - $${(charge.amount / 100).toFixed(2)}`
  );

  // Find and update related transaction
  if (charge.metadata?.artistId) {
    const artistId = parseInt(charge.metadata.artistId);
    await db.logAnalyticsEvent({ userId: artistId, eventType: "payment_refunded" });
  }
}

// Main webhook handler
export async function handleStripeWebhook(event: any) {
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutSessionCompleted(
        event.data.object as Stripe.Checkout.Session
      );
      break;

    case "payment_intent.succeeded":
      await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
      break;

    case "transfer.paid":
      await handleTransferPaid(event.data.object as Stripe.Transfer);
      break;

    case "transfer.failed":
      await handleTransferFailed(event.data.object as Stripe.Transfer);
      break;

    case "payout.paid":
      await handlePayoutPaid(event.data.object as Stripe.Payout);
      break;

    case "charge.refunded":
      await handleChargeRefunded(event.data.object as Stripe.Charge);
      break;

    default:
      console.log(`[Stripe] Unhandled event type: ${event.type}`);
  }
}
