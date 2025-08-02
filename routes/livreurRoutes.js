const express = require("express")
const Livreur = require("../models/Livreur")

const router = express.Router()

// Créer un livreur
router.post("/", async (req, res) => {
  try {
    const { nom, prenom, mail, numTel, vehicule } = req.body

    // Générer un ID unique
    const IDLivreur = `LIV_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const livreur = new Livreur({
      IDLivreur,
      nom,
      prenom,
      mail,
      numTel,
      vehicule,
    })

    await livreur.save()
    res.status(201).json({ message: "Livreur créé avec succès", livreur })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les livreurs
router.get("/", async (req, res) => {
  try {
    const livreurs = await Livreur.find()
    res.json(livreurs)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les livreurs disponibles
router.get("/disponibles", async (req, res) => {
  try {
    const livreurs = await Livreur.find({ disponible: true })
    res.json(livreurs)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un livreur par ID
router.get("/:id", async (req, res) => {
  try {
    const livreur = await Livreur.findById(req.params.id)
    if (!livreur) {
      return res.status(404).json({ message: "Livreur non trouvé" })
    }
    res.json(livreur)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour un livreur
router.put("/:id", async (req, res) => {
  try {
    const { nom, prenom, mail, numTel, vehicule, disponible } = req.body

    const livreur = await Livreur.findByIdAndUpdate(
      req.params.id,
      { nom, prenom, mail, numTel, vehicule, disponible },
      { new: true },
    )

    if (!livreur) {
      return res.status(404).json({ message: "Livreur non trouvé" })
    }

    res.json({ message: "Livreur mis à jour", livreur })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Changer la disponibilité d'un livreur
router.put("/:id/disponibilite", async (req, res) => {
  try {
    const { disponible } = req.body

    const livreur = await Livreur.findByIdAndUpdate(req.params.id, { disponible }, { new: true })

    if (!livreur) {
      return res.status(404).json({ message: "Livreur non trouvé" })
    }

    res.json({ message: "Disponibilité mise à jour", livreur })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un livreur
router.delete("/:id", async (req, res) => {
  try {
    const livreur = await Livreur.findByIdAndDelete(req.params.id)
    if (!livreur) {
      return res.status(404).json({ message: "Livreur non trouvé" })
    }
    res.json({ message: "Livreur supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
