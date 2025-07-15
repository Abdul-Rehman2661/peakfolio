import User from "../models/user.model.js";
import bcrypt from "bcrypt";

// CREATE a new user
export const createUser = async (userData) => {
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const newUser = new User({ ...userData, password: hashedPassword });
  return await newUser.save();
};

// FIND user by email
export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

// FIND user by ID
export const findUserById = async (id) => {
  return await User.findById(id);
};

// FIND and populate cards
export const findUserWithCardsByEmail = async (email) => {
  return await User.findOne({ email }).populate("defaultCard cards");
};

export const findUserWithCardsById = async (id) => {
  return await User.findById(id).populate("defaultCard cards");
};

// UPDATE user profile
export const updateUserProfileData = async (user, data, file) => {
  Object.assign(user, data);
  if (file) {
    user.resume = file.filename;
  }
  return await user.save();
};

// UPDATE user settings
export const updateUserSettingsById = async (id, fields) => {
  return await User.findByIdAndUpdate(id, { $set: fields }, { new: true });
};
