const mongoose = require("mongoose")

const adminSchema = new mongoose.Schema(
  {
    AdminId: {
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
    adresse: {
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
    role: {
      type: String,
      enum: ["super_admin", "admin", "moderateur"],
      default: "admin",
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Admin", adminSchema)
