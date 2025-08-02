const express = require("express")
const Admin = require("../models/Admin")

const router = express.Router()

// Créer un admin
router.post("/", async (req, res) => {
  try {
    const { nom, prenom, adresse, mail, numTel, role } = req.body

    // Générer un ID unique
    const AdminId = `ADM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const admin = new Admin({
      AdminId,
      nom,
      prenom,
      adresse,
      mail,
      numTel,
      role,
    })

    await admin.save()
    res.status(201).json({ message: "Admin créé avec succès", admin })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les admins
router.get("/", async (req, res) => {
  try {
    const admins = await Admin.find()
    res.json(admins)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un admin par ID
router.get("/:id", async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id)
    if (!admin) {
      return res.status(404).json({ message: "Admin non trouvé" })
    }
    res.json(admin)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour un admin
router.put("/:id", async (req, res) => {
  try {
    const { nom, prenom, adresse, mail, numTel, role } = req.body

    const admin = await Admin.findByIdAndUpdate(
      req.params.id,
      { nom, prenom, adresse, mail, numTel, role },
      { new: true },
    )

    if (!admin) {
      return res.status(404).json({ message: "Admin non trouvé" })
    }

    res.json({ message: "Admin mis à jour", admin })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un admin
router.delete("/:id", async (req, res) => {
  try {
    const admin = await Admin.findByIdAndDelete(req.params.id)
    if (!admin) {
      return res.status(404).json({ message: "Admin non trouvé" })
    }
    res.json({ message: "Admin supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
