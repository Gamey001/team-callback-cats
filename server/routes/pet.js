const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const {
  createPet,
  getPets,
  getPet,
  reanalyzePet,
  getMatches,
} = require("../controllers/pet");

router.route("/").post(protect, createPet);
router.route("/").get(protect, getPets);
router.route("/:id").get(protect, getPet);
router.route("/:id/reanalyze").post(protect, reanalyzePet);
router.route("/:id/matches").get(protect, getMatches);

module.exports = router;
