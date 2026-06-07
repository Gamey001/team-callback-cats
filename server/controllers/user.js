const User = require("../models/User");
const asyncHandler = require("express-async-handler");

// @route POST /users
// @desc Search for users
// @access Private
exports.searchUsers = asyncHandler(async (req, res, next) => {
  const searchString = req.query.search;

  // Empty search returns everyone except the requester; otherwise filter by username.
  const query = searchString
    ? { username: { $regex: searchString, $options: "i" } }
    : {};

  const users = await User.find({
    ...query,
    _id: { $ne: req.user.id },
  }).select("-password");

  res.status(200).json({ users: users });
});

