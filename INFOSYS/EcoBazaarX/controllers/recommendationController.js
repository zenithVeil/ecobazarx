const Product = require("../models/Product");

const emissionFactors = {
  electronics: 45.0, clothing: 10.0, food: 2.5,
  furniture: 30.0, appliances: 60.0, toys: 5.0,
  books: 1.5, sports: 8.0, beauty: 3.0, default: 10.0,
};

const getEmission = (product) => {
  const factor = emissionFactors[product.category.toLowerCase()] || emissionFactors.default;
  return product.carbonScore * factor * 0.1;
};

// Get low-emission alternatives for a product
exports.getAlternatives = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Find products in same category with lower carbon score
    const alternatives = await Product.find({
      category: product.category,
      carbonScore: { $lt: product.carbonScore },
      _id: { $ne: product._id },
    })
      .sort({ carbonScore: 1 })
      .limit(5)
      .lean();

    const enriched = alternatives.map((p) => ({
      ...p,
      estimatedEmission_kgCO2: parseFloat(getEmission(p).toFixed(2)),
      sustainabilityCategory: getEmission(p) <= 10 ? "Low" : getEmission(p) <= 30 ? "Medium" : "High",
      carbonSaving_kgCO2: parseFloat((getEmission(product) - getEmission(p)).toFixed(2)),
    }));

    res.json({
      originalProduct: {
        _id: product._id,
        name: product.name,
        carbonScore: product.carbonScore,
        estimatedEmission_kgCO2: parseFloat(getEmission(product).toFixed(2)),
      },
      alternatives: enriched,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get top low-emission products overall or by category
exports.getLowEmissionProducts = async (req, res) => {
  try {
    const { category, limit = 10 } = req.query;
    let query = {};
    if (category) query.category = { $regex: category, $options: "i" };

    const products = await Product.find(query).sort({ carbonScore: 1 }).limit(parseInt(limit)).lean();

    const enriched = products.map((p) => ({
      ...p,
      estimatedEmission_kgCO2: parseFloat(getEmission(p).toFixed(2)),
      sustainabilityCategory: getEmission(p) <= 10 ? "Low" : getEmission(p) <= 30 ? "Medium" : "High",
    }));

    res.json({ count: enriched.length, products: enriched });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get recommended eco products for a user based on their history
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const UserActivity = require("../models/UserActivity");
    const activities = await UserActivity.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Extract categories from recent activity
    const productIds = activities.map((a) => a.productId);
    const viewedProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const categories = [...new Set(viewedProducts.map((p) => p.category))];

    // Find low carbon products in those categories
    const recommendations = await Product.find({
      category: { $in: categories },
      carbonScore: { $lte: 30 },
      _id: { $nin: productIds },
    })
      .sort({ carbonScore: 1 })
      .limit(10)
      .lean();

    const enriched = recommendations.map((p) => ({
      ...p,
      estimatedEmission_kgCO2: parseFloat(getEmission(p).toFixed(2)),
      sustainabilityCategory: "Low",
    }));

    res.json({ count: enriched.length, recommendations: enriched });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};