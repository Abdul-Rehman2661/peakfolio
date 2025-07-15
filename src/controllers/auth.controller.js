import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserWithCardsByEmail,
  findUserWithCardsById,
  updateUserProfileData,
  updateUserSettingsById,
} from "../services/auth.service.js";

import { generateToken } from "../utilities/jwt.js";
import { signupValidation, loginValidation } from "../validation/auth.validation.js";

import bcrypt from "bcrypt";

import messages from "../utilities/messages.js";
import {
  successResponse,
  badRequestErrorResponse,
  notFoundResponse,
  serverErrorResponse,
} from "../utilities/response.js";

export const signup = async (req, res) => {
  const userData = { ...req.body };
  const { error } = signupValidation(userData);

  if (error) {
    return badRequestErrorResponse(res, messages.empytyField);
  }

  try {
    const userExists = await findUserByEmail(userData.email);
    if (userExists) {
      return badRequestErrorResponse(res, messages.emailAlreadyExist);
    }

    const newUser = await createUser(userData);

    generateToken(newUser._id, newUser.role, res);

    return successResponse(res, messages.userRegister, {
      _id: newUser._id,
      email: newUser.email,
      fullName: newUser.fullName,
    });
  } catch (err) {
    return serverErrorResponse(res, err);
  }
};

export const login = async (req, res) => {
  const credentials = { ...req.body };
  const { error } = loginValidation(credentials);

  if (error) {
    return badRequestErrorResponse(res, messages.validationErrors);
  }

  try {
    const user = await findUserWithCardsByEmail(credentials.email);

    if (!user || !(await bcrypt.compare(credentials.password, user.password))) {
      return badRequestErrorResponse(res, messages.incorrectPassword);
    }

    generateToken(user._id, user.role, res);

    return successResponse(res, messages.ok, {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      defaultCard: user.defaultCard,
      cards: user.cards,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const data = { ...req.body };

    const user = await findUserById(userId);
    if (!user) {
      return notFoundResponse(res, messages.NotFound);
    }

    await updateUserProfileData(user, data, req.file);

    const updatedUser = await findUserWithCardsById(userId);

    return successResponse(res, messages.updateSuccess, {
      user: updatedUser,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};

export const updateUserSettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const updates = { ...req.body };

    const validFields = {
      darkMode: typeof updates.darkMode === "boolean",
      categories: Array.isArray(updates.categories),
      statistics: Array.isArray(updates.statistics),
      primaryColor: typeof updates.primaryColor === "string",
      secondaryColor: typeof updates.secondaryColor === "string",
    };

    const updatedFields = Object.entries(validFields).reduce((acc, [key, valid]) => {
      if (valid) acc[key] = updates[key];
      return acc;
    }, {});

    if (updates.notifications) {
      const notif = updates.notifications;

      if (typeof notif.achievementsReminders === "boolean") {
        updatedFields["notifications.achievementsReminders"] =
          notif.achievementsReminders;
      }

      if (typeof notif.goalDeadlines === "boolean") {
        updatedFields["notifications.goalDeadlines"] = notif.goalDeadlines;
      }
    }

    const updatedUser = await updateUserSettingsById(userId, updatedFields);

    if (!updatedUser) {
      return notFoundResponse(res, messages.NotFound);
    }

    return successResponse(res, messages.updateSuccess, {
      user: updatedUser,
    });
  } catch (error) {
    return serverErrorResponse(res, error);
  }
};
