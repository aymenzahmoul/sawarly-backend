const express = require("express")
const Commande = require("../models/Commande")
const User = require("../models/User")
const Livreur = require("../models/Livreur")

const router = express.Router()

// Créer une commande
router.post("/", async (req, res) => {
  try {
    const { adresse, userId, items, totalAmount } = req.body

    // Générer un ID unique pour la commande
    const commandeId = `CMD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const commande = new Commande({
      ID: commandeId,
      adresse,
      userId,
      items,
      totalAmount,
    })

    await commande.save()

    const populatedCommande = await Commande.findById(commande._id)
      .populate("userId", "nom prenom mail")
      .populate("items.personaliser")

    res.status(201).json({
      message: "Commande créée avec succès",
      commande: populatedCommande,
    })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir toutes les commandes
router.get("/", async (req, res) => {
  try {
    const commandes = await Commande.find()
      .populate("userId", "nom prenom mail")
      .populate("livreurId", "nom prenom")
      .populate("adminId", "nom prenom")
      .populate("items.personaliser")

    res.json(commandes)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir une commande par ID
router.get("/:id", async (req, res) => {
  try {
    const commande = await Commande.findById(req.params.id)
      .populate("userId", "nom prenom mail")
      .populate("livreurId", "nom prenom")
      .populate("adminId", "nom prenom")
      .populate("items.personaliser")

    if (!commande) {
      return res.status(404).json({ message: "Commande non trouvée" })
    }

    res.json(commande)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les commandes d'un utilisateur
router.get("/user/:userId", async (req, res) => {
  try {
    const commandes = await Commande.find({ userId: req.params.userId })
      .populate("livreurId", "nom prenom")
      .populate("items.personaliser")
      .sort({ createdAt: -1 })

    res.json(commandes)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour le statut d'une commande
router.put("/:id/statut", async (req, res) => {
  try {
    const { statut, livreurId, adminId } = req.body

    const updateData = { statut }
    if (livreurId) updateData.livreurId = livreurId
    if (adminId) updateData.adminId = adminId

    const commande = await Commande.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate("userId", "nom prenom mail")
      .populate("livreurId", "nom prenom")

    if (!commande) {
      return res.status(404).json({ message: "Commande non trouvée" })
    }

    res.json({ message: "Statut mis à jour", commande })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Assigner un livreur à une commande
router.put("/:id/assign-livreur", async (req, res) => {
  try {
    const { livreurId } = req.body

    const commande = await Commande.findByIdAndUpdate(
      req.params.id,
      { livreurId, statut: "en_livraison" },
      { new: true },
    ).populate("livreurId", "nom prenom")

    if (!commande) {
      return res.status(404).json({ message: "Commande non trouvée" })
    }

    // Marquer le livreur comme non disponible
    await Livreur.findByIdAndUpdate(livreurId, { disponible: false })

    res.json({ message: "Livreur assigné", commande })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer une commande
router.delete("/:id", async (req, res) => {
  try {
    const commande = await Commande.findByIdAndDelete(req.params.id)
    if (!commande) {
      return res.status(404).json({ message: "Commande non trouvée" })
    }
    res.json({ message: "Commande supprimée" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
