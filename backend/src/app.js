const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const creditoRoutes = require("./routes/credito.routes");
const entitiesRoutes = require("./routes/entities.routes");

function validateRuntimeConfig() {
  const jwtSecret = process.env.JWT_SECRET;
  const isProduction = process.env.NODE_ENV === "production";
  const weakSecrets = new Set([
    "secret",
    "changeme",
    "cambia_este_secret_largo_en_desarrollo"
  ]);

  if (!jwtSecret) {
    console.error("Falta JWT_SECRET en el archivo .env");
    process.exit(1);
  }

  if (isProduction && (jwtSecret.length < 32 || weakSecrets.has(jwtSecret))) {
    console.error("JWT_SECRET debe ser largo y no predecible en produccion");
    process.exit(1);
  }
}

validateRuntimeConfig();

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Demasiadas solicitudes. Intenta nuevamente en unos minutos."
  }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Demasiados intentos de autenticacion. Intenta nuevamente mas tarde."
  }
});

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origen no permitido por CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use("/api", apiLimiter);
app.use(["/api/auth/login", "/api/auth/register", "/api/auth/bootstrap-admin"], authLimiter);

app.get("/", (req, res) => {
  res.json({ message: "Backend Altoque funcionando correctamente" });
});

app.get("/health", (req, res) => {
  res.json({ success: true, service: "altoque-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/creditos", creditoRoutes);
app.use("/api/entities", entitiesRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: err.message || "Error interno del servidor"
  });
});

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
