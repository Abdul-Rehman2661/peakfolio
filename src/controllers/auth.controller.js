import {
  createUser,
  findUserByEmail,
  findUserById,
  findUserWithCardsByEmail,
  updateUserData,
  getAllUsersService,
  getLoggedInUserService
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
  validationErrorResponse,
  authorizationErrorResponse
} from "../utilities/response.js";
import { createStripeCustomerService } from "../services/payment.service.js";
import {fetchAllPackages} from "../lib/stripe.js"
import User from "../models/user.model.js"

export const signup = async (req, res) => {
  const userData = { ...req.body };

  const { error } = signupValidation(userData);
  if (error) {
    const errors = error.details.map((err) => ({
      field: err.context.label || err.context.key,
      message: `${err.context.label || err.context.key} is required or invalid`,
    }));
    return validationErrorResponse(res, errors);
  }

  try {
    const userExists = await findUserByEmail(userData.email);
    if (userExists) {
      return badRequestErrorResponse(res, messages.emailAlreadyExist);
    }

    const newUser = await createUser(userData);

    const stripeCustomer = await createStripeCustomerService(newUser.email, newUser.fullName);

    newUser.stripeCustomerId = stripeCustomer.id;
    await newUser.save();

    generateToken(newUser._id, newUser.role, res);

    const packagesResponse = await fetchAllPackages();
    console.log("packagesResponse", packagesResponse);


// Step 2: Find the Free Tier package (unit_amount === 0)
const freePackage = packagesResponse?.find(pkg => pkg.unit_amount === 0);
console.log("freePackage", freePackage);

if (freePackage) {
  const freePackageId = freePackage.id; // Stripe Price ID

   await User.findByIdAndUpdate(newUser._id, {
   
    selectedPackage:freePackageId,
    
  });

  console.log("Stored Free Package ID in user:", freePackageId);
} else {
  console.warn("No free package found.");
}

    return successResponse(res, messages.userRegister, {
      _id: newUser._id,
      email: newUser.email,
      fullName: newUser.fullName,
      stripeCustomerId: newUser.stripeCustomerId,
    });
  } catch (err) {
    console.error("Signup error:", err);
    return serverErrorResponse(res, messages.SignUpErr);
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
    return serverErrorResponse(res, messages.logInErr);
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await getAllUsersService();
    return successResponse(res, messages.ok, users);
  } catch (error) {
    return serverErrorResponse(res, GetAllUserErr);
  }
}

export const getLoggedInUser = async (req, res) => {
  try {

    const user = await getLoggedInUserService(req.user.userId);
    if (!user) {
      return authorizationErrorResponse(res, messages.taskNotFound);
    }

    return successResponse(res, messages.ok, user);
  } catch (error) {
    return serverErrorResponse(res, messages.GetLoggedInUserErr);
  }
};

export const updateUser = async (req, res) => {
  try {
    const userId = req.user.userId;
    const updates = { ...req.body };
    
    const user = await findUserById(userId);

    if (!user) return notFoundResponse(res, messages.NotFound);

    const updatedUser = await updateUserData(user, updates, req.files);
    
    if (!updatedUser) return notFoundResponse(res, messages.NotFound);

    return successResponse(res, messages.updateSuccess, {
      user: updatedUser,
      ...(updatedUser.resume && { resumeUrl: updatedUser.resume }),
    });
    

   
  } catch (error) {
    console.log(error)
    return serverErrorResponse(res, messages.UpdateUserErr); 
  }
};

export const uploadFileToImageKit = async (file, fileName, folderPath) => {
  const fileBuffer = await fs.readFile(file.path);

  const response = await imagekit.upload({
    file: fileBuffer,
    fileName: fileName,
    folder: folderPath,
    useUniqueFileName: true,
  });

  // Optional: delete local file
  await fs.unlink(file.path);

  return response;
};


export const logout = (req, res) => {
  try {
    res.cookie("jwt", "", { maxAge: 0 });
    return successResponse(res, messages.logout);
  } catch (error) {
    return serverErrorResponse(res, messages.logOutErr); 
  }
};


