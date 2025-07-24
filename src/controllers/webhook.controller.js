import * as stripe from "../lib/stripe.js";
import Resume from "../models/resume.model.js";

export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('⚠️ Webhook signature verification failed', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle payment success
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    if (paymentIntent.metadata.purpose === 'resume_download') {
      try {
        await Resume.findOneAndUpdate(
          { 
            fileId: paymentIntent.metadata.fileId,
            userId: paymentIntent.metadata.userId
          },
          { 
            $set: { 
              isPaid: true,
              paidAt: new Date(),
              paymentIntentId: paymentIntent.id,
              paymentAmount: paymentIntent.amount / 100
            } 
          }
        );
        console.log(`✅ Marked resume ${paymentIntent.metadata.fileId} as paid`);
      } catch (err) {
        console.error('⚠️ Failed to update resume payment status', err);
      }
    }
  }

  res.json({ received: true });
};