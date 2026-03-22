const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// ─── Swagger Setup ────────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "EcoBazaarX API",
      version: "1.0.0",
      description: "Carbon footprint tracking & eco product recommendation API",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./routes/*.js"],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",            require("./routes/authRoutes"));
app.use("/api/users",           require("./routes/userRoutes"));
app.use("/api/products",        require("./routes/productRoutes"));
app.use("/api/carbon",          require("./routes/carbonRoutes"));
app.use("/api/predict",         require("./routes/predictionRoutes"));
app.use("/api/recommendations", require("./routes/recommendationRoutes"));
app.use("/api/activity",        require("./routes/activityRoutes"));
// ─── Protected test route ─────────────────────────────────────────────────────
const protect = require("./middleware/authMiddleware");
app.get("/api/protected", protect, (req, res) => {
  res.json({ message: "Access granted", user: req.user });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

app.listen(process.env.PORT || 5000, () =>
  console.log(`Server running on port ${process.env.PORT || 5000}`)
);
