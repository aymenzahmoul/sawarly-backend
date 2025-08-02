const mongoose = require("mongoose")

const livreurSchema = new mongoose.Schema(
  {
    IDLivreur: {
      type: String,
      required: true,
      unique: true,
    },
    nom: {
      type: String,
      required: true,
    },
    prenom: {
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
    vehicule: {
      type: String,
      required: true,
    },
    disponible: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Livreur", livreurSchema)
