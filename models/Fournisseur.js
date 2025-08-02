const mongoose = require("mongoose")

const fournisseurSchema = new mongoose.Schema(
  {
    IDFournisseur: {
      type: String,
      required: true,
      unique: true,
    },
    nom: {
      type: String,
      required: true,
    },
    mail: {
      type: String,
      required: true,
      unique: true,
    },
    numTel: {
      type: Number,
      required: true,
    },
    adresse: {
      type: String,
      required: true,
    },
    specialite: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Fournisseur", fournisseurSchema)
