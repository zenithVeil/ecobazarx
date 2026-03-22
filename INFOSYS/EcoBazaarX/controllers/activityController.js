const UserActivity = require("../models/UserActivity");
const Product = require("../models/Product");

const emissionFactors = {
  electronics: 45.0, clothing: 10.0, food: 2.5,
  furniture: 30.0, appliances: 60.0, toys: 5.0,
  books: 1.5, sports: 8.0, beauty: 3.0, default: 10.0,
};

// Track a product view or purchase
exports.trackActivity = async (req, res) => {
  try {
    const { productId, activityType } = req.body; // activityType: "view" | "purchase"
    if (!["view", "purchase"].includes(activityType)) {
      return res.status(400).json({ message: "activityType must be 'view' or 'purchase'" });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const factor = emissionFactors[product.category.toLowerCase()] || emissionFactors.default;
    const carbonFootprint = parseFloat((product.carbonScore * factor * 0.1).toFixed(2));

    const activity = await UserActivity.create({
      userId: req.user.id,
      productId,
      activityType,
      carbonFootprint,
    });

    res.status(201).json({ message: "Activity tracked", activity });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get user's activity history
exports.getActivityHistory = async (req, res) => {
  try {
    const activities = await UserActivity.find({ userId: req.user.id })
      .populate("productId", "name category carbonScore image")
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get user's carbon footprint metrics (aggregated)
exports.getCarbonMetrics = async (req, res) => {
  try {
    const activities = await UserActivity.find({ userId: req.user.id });

    const totalCarbon = parseFloat(
      activities.reduce((sum, a) => sum + a.carbonFootprint, 0).toFixed(2)
    );
    const purchaseCarbon = parseFloat(
      activities.filter((a) => a.activityType === "purchase")
        .reduce((sum, a) => sum + a.carbonFootprint, 0).toFixed(2)
    );
    const totalPurchases = activities.filter((a) => a.activityType === "purchase").length;
    const avgCarbonPerPurchase = totalPurchases > 0
      ? parseFloat((purchaseCarbon / totalPurchases).toFixed(2)) : 0;

    res.json({
      userId: req.user.id,
      totalActivities: activities.length,
      totalPurchases,
      totalCarbonFootprint_kgCO2: totalCarbon,
      purchaseCarbonFootprint_kgCO2: purchaseCarbon,
      avgCarbonPerPurchase_kgCO2: avgCarbonPerPurchase,
      sustainabilityRating:
        avgCarbonPerPurchase <= 5 ? "Excellent 🌱" :
        avgCarbonPerPurchase <= 15 ? "Good 🌿" :
        avgCarbonPerPurchase <= 30 ? "Average 🌾" : "Poor 🏭",
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};