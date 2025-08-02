const mongoose = require("mongoose")

const commandeSchema = new mongoose.Schema(
  {
    ID: {
      type: String,
      required: true,
      unique: true,
    },
    adresse: {
      type: String,
      required: true,
    },
    statut: {
      type: String,
      enum: ["en_attente", "confirmee", "en_preparation", "en_livraison", "livree", "annulee"],
      default: "en_attente",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    livreurId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Livreur",
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    items: [
      {
        personaliser: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Personaliser",
        },
        quantite: Number,
        prix: Number,
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Commande", commandeSchema)
