const CheckIn = require("../models/CheckIn");
const Pet = require("../models/Pet");
const asyncHandler = require("express-async-handler");
const { generateCheckInSummary } = require("../utils/openai");

// @route POST /checkins
// @desc Sitter posts a check-in (notes + photos); AI generates the owner report
// @access Private
exports.createCheckIn = asyncHandler(async (req, res) => {
  const { petId, requestId, notes, photoUrls } = req.body;

  if (!petId) {
    res.status(400);
    throw new Error("petId is required");
  }

  const pet = await Pet.findById(petId);
  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  let aiReport = null;
  try {
    aiReport = await generateCheckInSummary({
      pet,
      notes,
      photoUrls: photoUrls || [],
    });
  } catch (err) {
    console.log("AI check-in summary failed:", err.message);
  }

  const checkIn = await CheckIn.create({
    petId,
    sitterId: req.user.id,
    requestId,
    notes,
    photoUrls: photoUrls || [],
    aiReport,
  });

  res.status(201).json({ checkIn });
});

// @route GET /checkins?petId=...
// @desc Get the AI check-in reports for a pet (owner or sitter)
// @access Private
exports.getCheckIns = asyncHandler(async (req, res) => {
  const { petId } = req.query;

  if (!petId) {
    res.status(400);
    throw new Error("petId query param is required");
  }

  const pet = await Pet.findById(petId);
  if (!pet) {
    res.status(404);
    throw new Error("Pet not found");
  }

  // Only the pet's owner or a sitter who posted a check-in may view them.
  const checkIns = await CheckIn.find({ petId }).sort({ createdAt: -1 });

  const isOwner = String(pet.ownerId) === req.user.id;
  const isSitter = checkIns.some((c) => String(c.sitterId) === req.user.id);
  if (!isOwner && !isSitter) {
    res.status(403);
    throw new Error("Not authorized to view these check-ins");
  }

  res.status(200).json({ checkIns });
});
