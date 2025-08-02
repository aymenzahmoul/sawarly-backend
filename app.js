const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// 🔌 Connexion MongoDB
const mongoURI = process.env.MONGODB_URI ;

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => {
    console.error("❌ Erreur de connexion à MongoDB:", err.message);
    process.exit(1);
  });

// 🌐 Middlewares
app.use(logger("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// 📁 Fichiers statiques pour les uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 📦 Routes API
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/fournisseurs", require("./routes/fournisseurRoutes"));
app.use("/api/commandes", require("./routes/commandeRoutes"));
app.use("/api/livreurs", require("./routes/livreurRoutes"));
app.use("/api/admins", require("./routes/adminRoutes"));
app.use("/api/paiements", require("./routes/paiementRoutes"));
app.use("/api/personaliser", require("./routes/personaliserRoutes"));
app.use("/api/photos", require("./routes/photoRoutes"));

// 🧪 Route de test
app.get("/", (req, res) => {
  res.json({
    message: "API Food Delivery Backend",
    version: "1.0.0",
    endpoints: {
      users: "/api/users",
      fournisseurs: "/api/fournisseurs",
      commandes: "/api/commandes",
      livreurs: "/api/livreurs",
      admins: "/api/admins",
      paiements: "/api/paiements",
      personaliser: "/api/personaliser",
      photos: "/api/photos",
    },
  });
});

// ❌ 404 - Route non trouvée
app.use((req, res, next) => {
  res.status(404).json({
    message: "Route non trouvée",
    error: "Not Found",
  });
});

// 💥 Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error("Erreur:", err);

  res.status(err.status || 500).json({
    message: err.message,
    error: req.app.get("env") === "development" ? err : "Erreur interne du serveur",
  });
});

module.exports = app;
