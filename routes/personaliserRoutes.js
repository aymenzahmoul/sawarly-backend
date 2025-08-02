const express = require("express")
const Personaliser = require("../models/Personaliser")

const router = express.Router()

// Créer un élément personnalisé
router.post("/", async (req, res) => {
  try {
    const { type, quantite, nom, description, prix, fournisseurId, userId, ingredients, allergenes } = req.body

    // Générer un ID unique
    const PersId = `PERS_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const personaliser = new Personaliser({
      PersId,
      type,
      quantite,
      nom,
      description,
      prix,
      fournisseurId,
      userId,
      ingredients,
      allergenes,
    })

    await personaliser.save()

    const populatedPersonaliser = await Personaliser.findById(personaliser._id)
      .populate("fournisseurId", "nom specialite")
      .populate("userId", "nom prenom")

    res.status(201).json({ message: "Élément personnalisé créé avec succès", personaliser: populatedPersonaliser })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les éléments personnalisés
router.get("/", async (req, res) => {
  try {
    const personaliser = await Personaliser.find({ disponible: true })
      .populate("fournisseurId", "nom specialite")
      .populate("userId", "nom prenom")

    res.json(personaliser)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un élément personnalisé par ID
router.get("/:id", async (req, res) => {
  try {
    const personaliser = await Personaliser.findById(req.params.id)
      .populate("fournisseurId", "nom specialite")
      .populate("userId", "nom prenom")

    if (!personaliser) {
      return res.status(404).json({ message: "Élément personnalisé non trouvé" })
    }

    res.json(personaliser)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les éléments personnalisés par fournisseur
router.get("/fournisseur/:fournisseurId", async (req, res) => {
  try {
    const personaliser = await Personaliser.find({
      fournisseurId: req.params.fournisseurId,
      disponible: true,
    }).populate("fournisseurId", "nom specialite")

    res.json(personaliser)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les éléments personnalisés par utilisateur
router.get("/user/:userId", async (req, res) => {
  try {
    const personaliser = await Personaliser.find({ userId: req.params.userId }).populate(
      "fournisseurId",
      "nom specialite",
    )

    res.json(personaliser)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour un élément personnalisé
router.put("/:id", async (req, res) => {
  try {
    const { type, quantite, nom, description, prix, ingredients, allergenes, disponible } = req.body

    const personaliser = await Personaliser.findByIdAndUpdate(
      req.params.id,
      { type, quantite, nom, description, prix, ingredients, allergenes, disponible },
      { new: true },
    ).populate("fournisseurId", "nom specialite")

    if (!personaliser) {
      return res.status(404).json({ message: "Élément personnalisé non trouvé" })
    }

    res.json({ message: "Élément personnalisé mis à jour", personaliser })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un élément personnalisé
router.delete("/:id", async (req, res) => {
  try {
    const personaliser = await Personaliser.findByIdAndDelete(req.params.id)
    if (!personaliser) {
      return res.status(404).json({ message: "Élément personnalisé non trouvé" })
    }
    res.json({ message: "Élément personnalisé supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
