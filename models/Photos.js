const mongoose = require("mongoose")

const photosSchema = new mongoose.Schema(
  {
    photoId: {
      type: String,
      required: true,
      unique: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    URL: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    fournisseurId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fournisseur",
    },
    personaliser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Personaliser",
    },
    type: {
      type: String,
      enum: ["profile", "menu", "plat", "restaurant"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Photos", photosSchema)
