const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const petSchema = new mongoose.Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    breed: {
      type: String,
      default: "",
    },
    // Behavioral / care needs supplied by the owner.
    needs: {
      type: String,
      default: "",
    },
    // S3 URL of the uploaded pet photo.
    photoUrl: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    // Structured result from the OpenAI vision analysis.
    analysis: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = Pet = mongoose.model("pet", petSchema);
