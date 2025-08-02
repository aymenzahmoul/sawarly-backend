const express = require("express")
const multer = require("multer")
const path = require("path")
const Photos = require("../models/Photos")

const router = express.Router()

// Configuration de multer pour l'upload de fichiers
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname))
  },
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error("Seules les images sont autorisées"))
    }
  },
})

// Upload d'une photo
router.post("/upload", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Aucun fichier uploadé" })
    }

    const { fournisseurId, personaliser, type } = req.body

    // Générer un ID unique
    const photoId = `PHOTO_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const photo = new Photos({
      photoId,
      fileName: req.file.filename,
      URL: `/uploads/${req.file.filename}`,
      size: req.file.size,
      fournisseurId,
      personaliser,
      type,
    })

    await photo.save()

    const populatedPhoto = await Photos.findById(photo._id)
      .populate("fournisseurId", "nom")
      .populate("personaliser", "nom")

    res.status(201).json({ message: "Photo uploadée avec succès", photo: populatedPhoto })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir toutes les photos
router.get("/", async (req, res) => {
  try {
    const photos = await Photos.find().populate("fournisseurId", "nom").populate("personaliser", "nom")

    res.json(photos)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir une photo par ID
router.get("/:id", async (req, res) => {
  try {
    const photo = await Photos.findById(req.params.id).populate("fournisseurId", "nom").populate("personaliser", "nom")

    if (!photo) {
      return res.status(404).json({ message: "Photo non trouvée" })
    }

    res.json(photo)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les photos d'un fournisseur
router.get("/fournisseur/:fournisseurId", async (req, res) => {
  try {
    const photos = await Photos.find({ fournisseurId: req.params.fournisseurId }).populate("fournisseurId", "nom")

    res.json(photos)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir les photos par type
router.get("/type/:type", async (req, res) => {
  try {
    const photos = await Photos.find({ type: req.params.type })
      .populate("fournisseurId", "nom")
      .populate("personaliser", "nom")

    res.json(photos)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer une photo
router.delete("/:id", async (req, res) => {
  try {
    const photo = await Photos.findByIdAndDelete(req.params.id)
    if (!photo) {
      return res.status(404).json({ message: "Photo non trouvée" })
    }

    // Optionnel: supprimer le fichier du système de fichiers
    // const fs = require('fs');
    // fs.unlinkSync(`uploads/${photo.fileName}`);

    res.json({ message: "Photo supprimée" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
