const mongoose = require("mongoose")

const paiementSchema = new mongoose.Schema(
  {
    paiementID: {
      type: String,
      required: true,
      unique: true,
    },
    montant: {
      type: Number,
      required: true,
    },
    mode: {
      type: String,
      enum: ["carte_bancaire", "paypal", "especes", "virement"],
      required: true,
    },
    datePaiement: {
      type: Date,
      default: Date.now,
    },
    commandeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Commande",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    statut: {
      type: String,
      enum: ["en_attente", "valide", "refuse", "rembourse"],
      default: "en_attente",
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Paiement", paiementSchema)
