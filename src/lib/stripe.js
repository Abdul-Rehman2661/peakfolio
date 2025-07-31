import Stripe from "stripe";
import Card from "../models/card.model.js";
import User from "../models/user.model.js";
import Resume from "../models/resume.model.js"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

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

  console.log(paymentMethod.card);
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

export const chargeCustomer = async (userId, customerId, amount) => {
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


export const createResumePaymentIntent = async (userId, fileId) => {
  const user = await User.findById(userId).populate("defaultCard");
  
  if (!user) {
    throw new Error("User not found ");
  }
  
  if (!user.stripeCustomerId) {
    throw new Error("No Stripe customer ID - create customer first");
  }

  if (!user.defaultCard) {
    throw new Error("No default card - identical to $2 payment check");
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: 1000, 
    currency: "usd",
    customer: user.stripeCustomerId,
    payment_method: user.defaultCard.stripePaymentMethodId,
    off_session: true,
    confirm: true,
    metadata: { 
      userId: userId.toString(), 
      fileId,
      purpose: "resume_download" 
    }
  });

  return paymentIntent;
};

export const verifyResumePayment = async (paymentIntentId) => {
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  
  if (paymentIntent.status !== "succeeded") {
    throw new Error("Payment not completed");
  }

  return {
    success: true,
    userId: paymentIntent.metadata.userId,
    fileId: paymentIntent.metadata.fileId,
    amount: paymentIntent.amount / 100
  };
};

export const fetchAllPackages = async () => {
  // Step 1: Get all active prices
  const prices = await stripe.prices.list({ expand: ['data.product'], limit: 100 });
  console.log("prices", prices);
  // Step 2: Format the response
  const packages = prices.data.map((price) => {
    const product = price.product;
    console.log("product", product);
    return {
      id: price.id,
      productId: product.id,
      name: product.name,
      description: product.description,
      currency: price.currency,
      unit_amount: price.unit_amount / 100,
      interval: price.recurring?.interval || null,
      duration: price.recurring
        ? `${price.recurring.interval_count} ${price.recurring.interval}${price.recurring.interval_count > 1 ? 's' : ''}`
        : null,
    };
  });

  return packages;
};

export const fetchSinglePackage = async (priceId) => {
  const price = await stripe.prices.retrieve(priceId, {
    expand: ['product'],
  });

  return {
    id: price.id,
    productId: price.product.id,
    name: price.product.name,
    description: price.product.description,
    currency: price.currency,
    unit_amount: price.unit_amount / 100,
    interval: price.recurring?.interval || null,
    duration: price.recurring
    ? `${price.recurring.interval_count} ${price.recurring.interval}${price.recurring.interval_count > 1 ? 's' : ''}`
    : null,
  };
};