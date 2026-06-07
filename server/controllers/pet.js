const Pet = require("../models/Pet");
const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const { analyzePet, matchSitters } = require("../utils/openai");

// @route POST /pets
// @desc Create a pet profile and run AI analysis on the photo + profile
// @access Private
exports.createPet = asyncHandler(async (req, res) => {
  const { name, breed, needs, photoUrl, location } = req.body;

  if (!name) {
    res.status(400);
    throw new Error("Pet name is required");
  }

  let analysis = null;
  try {
    analysis = await analyzePet({ name, breed, needs, photoUrl });
  } catch (err) {
    // The pet should still save even if the AI call fails (e.g. no API key / quota).
    console.log("AI pet analysis failed:", err.message);
  }

  const pet = await Pet.create({
    ownerId: req.user.id,
    name,
    breed,
    needs,
    photoUrl,
    location,
    analysis,
  });

  res.status(201).json({ pet });
});

// @route GET /pets
// @desc List the logged-in user's pets
// @access Private
exports.getPets = asyncHandler(async (req, res) => {
  const pets = await Pet.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
  res.status(200).json({ pets });
});

// @route GET /pets/:id
// @desc Get a single pet (owner only)
// @access Private
exports.getPet = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet || String(pet.ownerId) !== req.user.id) {
    res.status(404);
    throw new Error("Pet not found");
  }
  res.status(200).json({ pet });
});

// @route POST /pets/:id/reanalyze
// @desc Re-run the AI analysis for a pet
// @access Private
exports.reanalyzePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet || String(pet.ownerId) !== req.user.id) {
    res.status(404);
    throw new Error("Pet not found");
  }

  pet.analysis = await analyzePet({
    name: pet.name,
    breed: pet.breed,
    needs: pet.needs,
    photoUrl: pet.photoUrl,
  });
  await pet.save();

  res.status(200).json({ pet });
});

// @route GET /pets/:id/matches
// @desc Recommend compatible sitters for this pet
// @access Private
exports.getMatches = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet || String(pet.ownerId) !== req.user.id) {
    res.status(404);
    throw new Error("Pet not found");
  }

  // Candidate sitters: available users other than the owner.
  const sitters = await User.find({
    _id: { $ne: req.user.id },
    available: true,
  }).select("-password");

  if (sitters.length === 0) {
    return res.status(200).json({ matches: [] });
  }

  const byId = {};
  sitters.forEach((s) => (byId[String(s._id)] = s));

  let matches;
  try {
    const result = await matchSitters({ pet, analysis: pet.analysis, sitters });
    // Attach the sitter document to each ranked match for easy rendering.
    matches = (result.matches || [])
      .map((m) => ({ ...m, sitter: byId[m.sitterId] }))
      .filter((m) => m.sitter);
  } catch (err) {
    // If the AI call fails (e.g. no API key/quota), still return the candidate
    // sitters so the feature is usable, just without AI ranking.
    console.log("AI sitter matching failed:", err.message);
    matches = sitters.map((s) => ({
      sitterId: String(s._id),
      score: 0,
      reason: "AI ranking unavailable — showing available sitters.",
      sitter: s,
    }));
  }

  res.status(200).json({ matches });
});
