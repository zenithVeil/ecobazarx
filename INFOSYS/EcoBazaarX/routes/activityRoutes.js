const express = require("express");
const router = express.Router();
const {
  trackActivity,
  getActivityHistory,
  getCarbonMetrics,
} = require("../controllers/activityController");
const protect = require("../middleware/authMiddleware");

router.post("/track", protect, trackActivity);
router.get("/history", protect, getActivityHistory);
router.get("/metrics", protect, getCarbonMetrics);

module.exports = router;