import Stripe from "stripe";
import Card from "../models/card.model.js";
import User from "../models/user.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCustomer = async (email, name) => {
  const user = await User.findOne({ email });

  if (!user) throw new Error("User not found");

  if (user.stripeCustomerId) {
    const existingCustomer = await stripe.customers.retrieve(user.stripeCustomerId);
    return existingCustomer;
  }

  const customer = await stripe.customers.create({ email, name });
  user.stripeCustomerId = customer.id;
  await user.save();

  return customer;
};


export const attachPaymentMethod = async (userId, customerId, paymentMethodId, cardholderName) => {
  await stripe.paymentMethods.attach(paymentMethodId, { customer: customerId });
  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);

  const card = await Card.findOneAndUpdate(
    { stripePaymentMethodId: paymentMethodId },
    {
      userId,
      stripePaymentMethodId: paymentMethodId,
      brand: paymentMethod.card.brand,
      last4: paymentMethod.card.last4,
      expMonth: paymentMethod.card.exp_month,
      expYear: paymentMethod.card.exp_year,
      name: cardholderName || paymentMethod.billing_details.name,
    },
    { upsert: true, new: true }
  );

  const user = await User.findById(userId);
  user.cards.push(card._id);
  if (!user.defaultCard) user.defaultCard = card._id;
  await user.save();

  return paymentMethodId;
};

export const setDefaultPaymentMethod = async (userId, customerId, paymentMethodId) => {
  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });

  const card = await Card.findOne({ stripePaymentMethodId: paymentMethodId });
  const user = await User.findById(userId);
  user.defaultCard = card._id;
  await user.save();

  return true;
};

export const chargeCustomer = async (userId, customerId, amount = 200) => {
  const user = await User.findById(userId).populate("defaultCard");
  if (!user.defaultCard) throw new Error("No default card");

  const paymentIntent = await stripe.paymentIntents.create({
    amount, 
    currency: "usd",
    customer: customerId,
    payment_method: user.defaultCard.stripePaymentMethodId,
    off_session: true,
    confirm: true,
  });

  return paymentIntent;
};
