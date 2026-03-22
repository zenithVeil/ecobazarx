const express = require("express");
const router = express.Router();
const {
  predictSustainability,
  predictBatch,
} = require("../controllers/predictionController");
const protect = require("../middleware/authMiddleware");

router.post("/predict", protect, predictSustainability);
router.post("/predict/batch", protect, predictBatch);

module.exports = router;