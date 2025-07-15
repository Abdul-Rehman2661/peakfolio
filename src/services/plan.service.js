import User from "../models/user.model.js";

export const subscribeToPlanService = async (userId, planType) => {
  const today = new Date();
  const expiresOn = new Date();
  expiresOn.setFullYear(today.getFullYear() + 1);

  const updateData = {
    plan: planType,
    isPro: planType === "pro" || planType === "enterprise",
    isEnterprise: planType === "enterprise",
    proActivatedOn: planType !== "free" ? today : null,
    proExpiresOn: planType !== "free" ? expiresOn : null,
  };

  return await User.findByIdAndUpdate(userId, updateData, { new: true });
};
