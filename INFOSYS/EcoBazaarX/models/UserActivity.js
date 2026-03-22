const mongoose = require("mongoose");

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    activityType: {
      type: String,
      enum: ["view", "purchase"],
      required: true,
    },
    carbonFootprint: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for fast user queries
userActivitySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("UserActivity", userActivitySchema);