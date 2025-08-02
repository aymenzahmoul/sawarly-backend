const express = require("express")
const Fournisseur = require("../models/Fournisseur")

const router = express.Router()

// Créer un fournisseur
router.post("/", async (req, res) => {
  try {
    const { nom, mail, numTel, adresse, specialite } = req.body

    // Générer un ID unique
    const IDFournisseur = `FOUR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const fournisseur = new Fournisseur({
      IDFournisseur,
      nom,
      mail,
      numTel,
      adresse,
      specialite,
    })

    await fournisseur.save()
    res.status(201).json({ message: "Fournisseur créé avec succès", fournisseur })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les fournisseurs
router.get("/", async (req, res) => {
  try {
    const fournisseurs = await Fournisseur.find()
    res.json(fournisseurs)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un fournisseur par ID
router.get("/:id", async (req, res) => {
  try {
    const fournisseur = await Fournisseur.findById(req.params.id)
    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" })
    }
    res.json(fournisseur)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour un fournisseur
router.put("/:id", async (req, res) => {
  try {
    const { nom, mail, numTel, adresse, specialite } = req.body

    const fournisseur = await Fournisseur.findByIdAndUpdate(
      req.params.id,
      { nom, mail, numTel, adresse, specialite },
      { new: true },
    )

    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" })
    }

    res.json({ message: "Fournisseur mis à jour", fournisseur })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un fournisseur
router.delete("/:id", async (req, res) => {
  try {
    const fournisseur = await Fournisseur.findByIdAndDelete(req.params.id)
    if (!fournisseur) {
      return res.status(404).json({ message: "Fournisseur non trouvé" })
    }
    res.json({ message: "Fournisseur supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
