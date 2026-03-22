const express = require("express");
const router = express.Router();
const {
  getUsers,
  getUserById,
  getProfile,
  updateProfile,
  updateUserRole,
  deleteUser,
} = require("../controllers/userController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

// Current user
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// Admin only
router.get("/", protect, authorize("admin"), getUsers);
router.get("/:id", protect, authorize("admin"), getUserById);
router.put("/:id/role", protect, authorize("admin"), updateUserRole);
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;