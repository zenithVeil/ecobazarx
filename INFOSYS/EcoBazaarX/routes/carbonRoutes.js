const express = require("express");
const router = express.Router();
const {
  calculateProductCarbon,
  calculateBulkCarbon,
  getEmissionFactors,
} = require("../controllers/carbonController");
const protect = require("../middleware/authMiddleware");

router.get("/factors", getEmissionFactors);
router.get("/product/:id", protect, calculateProductCarbon);
router.post("/bulk", protect, calculateBulkCarbon);

module.exports = router;