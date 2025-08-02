const mongoose = require("mongoose")

const connectDB = async () => {
  try {
    // Options de connexion optimisées pour MongoDB Atlas
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout après 5s
      socketTimeoutMS: 45000, // Fermer les sockets après 45s d'inactivité
      bufferMaxEntries: 0, // Désactiver le buffering mongoose
      bufferCommands: false, // Désactiver le buffering des commandes
      maxPoolSize: 10, // Maintenir jusqu'à 10 connexions socket
      minPoolSize: 5, // Maintenir un minimum de 5 connexions socket
      maxIdleTimeMS: 30000, // Fermer les connexions après 30s d'inactivité
      waitQueueTimeoutMS: 5000, // Faire échouer les requêtes après 5s d'attente
      heartbeatFrequencyMS: 10000, // Envoyer un ping toutes les 10s
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, options)

    console.log(`✅ MongoDB Atlas connecté: ${conn.connection.host}`)
    console.log(`📊 Base de données: ${conn.connection.name}`)
    console.log(`🌍 Région: ${conn.connection.host.split(".")[1]}`)

    return conn
  } catch (error) {
    console.error("❌ Erreur de connexion MongoDB Atlas:", error.message)

    // Log des erreurs spécifiques
    if (error.name === "MongoServerSelectionError") {
      console.error("🔍 Vérifiez:")
      console.error("   - Votre connexion internet")
      console.error("   - Les credentials MongoDB")
      console.error("   - Les règles de pare-feu/IP whitelist")
    }

    process.exit(1)
  }
}

// Gestion des événements de connexion
const setupConnectionEvents = () => {
  mongoose.connection.on("connected", () => {
    console.log("🔗 Mongoose connecté à MongoDB Atlas")
  })

  mongoose.connection.on("error", (err) => {
    console.error("❌ Erreur de connexion Mongoose:", err.message)
  })

  mongoose.connection.on("disconnected", () => {
    console.log("🔌 Mongoose déconnecté de MongoDB Atlas")
  })

  mongoose.connection.on("reconnected", () => {
    console.log("🔄 Mongoose reconnecté à MongoDB Atlas")
  })

  // Fermeture propre lors de l'arrêt de l'application
  process.on("SIGINT", async () => {
    try {
      await mongoose.connection.close()
      console.log("🛑 Connexion MongoDB fermée suite à l'arrêt de l'application")
      process.exit(0)
    } catch (error) {
      console.error("❌ Erreur lors de la fermeture de la connexion:", error)
      process.exit(1)
    }
  })

  process.on("SIGTERM", async () => {
    try {
      await mongoose.connection.close()
      console.log("🛑 Connexion MongoDB fermée suite au signal SIGTERM")
      process.exit(0)
    } catch (error) {
      console.error("❌ Erreur lors de la fermeture de la connexion:", error)
      process.exit(1)
    }
  })
}

module.exports = { connectDB, setupConnectionEvents }
