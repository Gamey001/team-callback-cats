const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { createCheckIn, getCheckIns } = require("../controllers/checkin");

router.route("/").post(protect, createCheckIn);
router.route("/").get(protect, getCheckIns);

module.exports = router;
