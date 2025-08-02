const express = require("express")
const Paiement = require("../models/Paiement")

const router = express.Router()

// Créer un paiement
router.post("/", async (req, res) => {
  try {
    const { montant, mode, commandeId, userId } = req.body

    // Générer un ID unique
    const paiementID = `PAY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const paiement = new Paiement({
      paiementID,
      montant,
      mode,
      commandeId,
      userId,
    })

    await paiement.save()

    const populatedPaiement = await Paiement.findById(paiement._id)
      .populate("commandeId", "ID statut")
      .populate("userId", "nom prenom mail")

    res.status(201).json({ message: "Paiement créé avec succès", paiement: populatedPaiement })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les paiements
router.get("/", async (req, res) => {
  try {
    const paiements = await Paiement.find()
      .populate("commandeId", "ID statut")
      .populate("userId", "nom prenom mail")
      .sort({ createdAt: -1 })

    res.json(paiements)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un paiement par ID
router.get("/:id", async (req, res) => {
  try {
    const paiement = await Paiement.findById(req.params.id)
      .populate("commandeId", "ID statut")
      .populate("userId", "nom prenom mail")

    if (!paiement) {
      return res.status(404).json({ message: "Paiement non trouvé" })
    }

    res.json(paiement)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les paiements d'un utilisateur
router.get("/user/:userId", async (req, res) => {
  try {
    const paiements = await Paiement.find({ userId: req.params.userId })
      .populate("commandeId", "ID statut")
      .sort({ createdAt: -1 })

    res.json(paiements)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour le statut d'un paiement
router.put("/:id/statut", async (req, res) => {
  try {
    const { statut } = req.body

    const paiement = await Paiement.findByIdAndUpdate(req.params.id, { statut }, { new: true })
      .populate("commandeId", "ID statut")
      .populate("userId", "nom prenom mail")

    if (!paiement) {
      return res.status(404).json({ message: "Paiement non trouvé" })
    }

    res.json({ message: "Statut du paiement mis à jour", paiement })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un paiement
router.delete("/:id", async (req, res) => {
  try {
    const paiement = await Paiement.findByIdAndDelete(req.params.id)
    if (!paiement) {
      return res.status(404).json({ message: "Paiement non trouvé" })
    }
    res.json({ message: "Paiement supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
