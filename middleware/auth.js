const jwt = require("jsonwebtoken")
const User = require("../models/User")

// Middleware d'authentification
const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return res.status(401).json({ message: "Accès refusé. Token manquant." })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_key")
    const user = await User.findById(decoded.userId).select("-password")

    if (!user) {
      return res.status(401).json({ message: "Token invalide." })
    }

    req.user = user
    next()
  } catch (error) {
    res.status(401).json({ message: "Token invalide." })
  }
}

// Middleware pour vérifier le rôle admin
const adminAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return res.status(401).json({ message: "Accès refusé. Token manquant." })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_key")
    const Admin = require("../models/Admin")
    const admin = await Admin.findById(decoded.userId)

    if (!admin) {
      return res.status(403).json({ message: "Accès refusé. Droits administrateur requis." })
    }

    req.admin = admin
    next()
  } catch (error) {
    res.status(401).json({ message: "Token invalide." })
  }
}

module.exports = { auth, adminAuth }
