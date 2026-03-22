const express = require("express");
const router = express.Router();
const {
  getAlternatives,
  getLowEmissionProducts,
  getPersonalizedRecommendations,
} = require("../controllers/recommendationController");
const protect = require("../middleware/authMiddleware");

router.get("/low-emission", getLowEmissionProducts);
router.get("/alternatives/:id", protect, getAlternatives);
router.get("/personalized", protect, getPersonalizedRecommendations);

module.exports = router;