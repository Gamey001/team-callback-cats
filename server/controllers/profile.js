const User = require("../models/User");
const asyncHandler = require("express-async-handler");

// Fields a user is allowed to update on their own profile.
const UPDATABLE_FIELDS = [
  "firstName",
  "lastName",
  "location",
  "phoneNumber",
  "profilePic",
  "gender",
  "description",
  "available",
  "availabilityDate",
  "availabilityHour",
];

const serializeUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  location: user.location,
  phoneNumber: user.phoneNumber,
  profilePic: user.profilePic,
  gender: user.gender,
  description: user.description,
  available: user.available,
  availabilityDate: user.availabilityDate,
  availabilityHour: user.availabilityHour,
});

// @route PATCH /profile
// @desc Update the logged-in user's profile
// @access Private
exports.updateProfile = asyncHandler(async (req, res) => {
  const id = req.user.id;

  // Only copy whitelisted fields that were actually provided.
  const updates = {};
  UPDATABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({ user: serializeUser(user) });
});

// @route GET /profile
// @desc Get the logged-in user's profile
// @access Private
exports.getProfile = asyncHandler(async (req, res) => {
  const id = req.user.id;

  const user = await User.findById(id);

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({ user: serializeUser(user) });
});

// @route GET /profile/all
// @desc Get all profiles (sitters list)
// @access Private
exports.getAllProfiles = asyncHandler(async (req, res) => {
  const users = await User.find({}, "-password");
  res.status(200).json({ users: users.map(serializeUser) });
});
