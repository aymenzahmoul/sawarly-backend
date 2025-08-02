const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const { body, validationResult } = require("express-validator")
const User = require("../models/User")

const router = express.Router()

// Créer un utilisateur
router.post(
  "/register",
  [
    body("nom").notEmpty().withMessage("Le nom est requis"),
    body("prenom").notEmpty().withMessage("Le prénom est requis"),
    body("mail").isEmail().withMessage("Email invalide"),
    body("password").isLength({ min: 6 }).withMessage("Le mot de passe doit contenir au moins 6 caractères"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { nom, prenom, adresse, mail, numTel, password } = req.body

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findOne({ mail })
      if (existingUser) {
        return res.status(400).json({ message: "Cet email est déjà utilisé" })
      }

      // Hasher le mot de passe
      const hashedPassword = await bcrypt.hash(password, 10)

      // Générer un ID unique
      const userId = `USER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      const user = new User({
        userId,
        nom,
        prenom,
        adresse,
        mail,
        numTel,
        password: hashedPassword,
      })

      await user.save()

      // Générer un token JWT
      const token = jwt.sign({ userId: user._id, mail: user.mail }, process.env.JWT_SECRET || "secret_key", {
        expiresIn: "24h",
      })

      res.status(201).json({
        message: "Utilisateur créé avec succès",
        user: {
          id: user._id,
          userId: user.userId,
          nom: user.nom,
          prenom: user.prenom,
          mail: user.mail,
        },
        token,
      })
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur", error: error.message })
    }
  },
)

// Connexion utilisateur
router.post("/login", async (req, res) => {
  try {
    const { mail, password } = req.body

    const user = await User.findOne({ mail })
    if (!user) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" })
    }

    const token = jwt.sign({ userId: user._id, mail: user.mail }, process.env.JWT_SECRET || "secret_key", {
      expiresIn: "24h",
    })

    res.json({
      message: "Connexion réussie",
      user: {
        id: user._id,
        userId: user.userId,
        nom: user.nom,
        prenom: user.prenom,
        mail: user.mail,
      },
      token,
    })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir tous les utilisateurs
router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password")
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Obtenir un utilisateur par ID
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password")
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" })
    }
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Mettre à jour un utilisateur
router.put("/:id", async (req, res) => {
  try {
    const { nom, prenom, adresse, mail, numTel } = req.body

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { nom, prenom, adresse, mail, numTel },
      { new: true },
    ).select("-password")

    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" })
    }

    res.json({ message: "Utilisateur mis à jour", user })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

// Supprimer un utilisateur
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" })
    }
    res.json({ message: "Utilisateur supprimé" })
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message })
  }
})

module.exports = router
