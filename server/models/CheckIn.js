const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const checkInSchema = new mongoose.Schema(
  {
    petId: {
      type: Schema.Types.ObjectId,
      ref: "pet",
      required: true,
    },
    sitterId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    // Optional link to the booking this check-in belongs to.
    requestId: {
      type: Schema.Types.ObjectId,
      ref: "request",
      required: false,
    },
    // Raw note the sitter typed.
    notes: {
      type: String,
      default: "",
    },
    // S3 URLs of photos the sitter uploaded.
    photoUrls: {
      type: [String],
      default: [],
    },
    // AI-generated owner-facing report: { mood, activities, wellbeing, summary }.
    aiReport: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = CheckIn = mongoose.model("checkin", checkInSchema);
