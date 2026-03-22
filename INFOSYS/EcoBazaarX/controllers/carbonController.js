const Product = require("../models/Product");

// Emission factors by category (kg CO2 per unit)
const emissionFactors = {
  electronics:    45.0,
  clothing:       10.0,
  food:            2.5,
  furniture:      30.0,
  appliances:     60.0,
  toys:            5.0,
  books:           1.5,
  sports:          8.0,
  beauty:          3.0,
  default:        10.0,
};

// Sustainability thresholds
const getSustainabilityCategory = (score) => {
  if (score <= 10) return "Low";
  if (score <= 30) return "Medium";
  return "High";
};

// Calculate carbon footprint for a single product
exports.calculateProductCarbon = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const factor = emissionFactors[product.category.toLowerCase()] || emissionFactors.default;
    const emission = parseFloat((product.carbonScore * factor * 0.1).toFixed(2));
    const sustainabilityCategory = getSustainabilityCategory(emission);

    res.json({
      productId: product._id,
      productName: product.name,
      category: product.category,
      carbonScore: product.carbonScore,
      estimatedEmission_kgCO2: emission,
      sustainabilityCategory,
      ecoLabel: product.ecoLabel,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Calculate carbon footprint for a list of product IDs (e.g. cart)
exports.calculateBulkCarbon = async (req, res) => {
  try {
    const { productIds } = req.body;
    if (!productIds || !Array.isArray(productIds)) {
      return res.status(400).json({ message: "Provide an array of productIds" });
    }

    const products = await Product.find({ _id: { $in: productIds } });
    let totalEmission = 0;

    const breakdown = products.map((product) => {
      const factor = emissionFactors[product.category.toLowerCase()] || emissionFactors.default;
      const emission = parseFloat((product.carbonScore * factor * 0.1).toFixed(2));
      totalEmission += emission;
      return {
        productId: product._id,
        productName: product.name,
        category: product.category,
        estimatedEmission_kgCO2: emission,
        sustainabilityCategory: getSustainabilityCategory(emission),
      };
    });

    totalEmission = parseFloat(totalEmission.toFixed(2));

    res.json({
      totalEmission_kgCO2: totalEmission,
      overallSustainability: getSustainabilityCategory(totalEmission / breakdown.length),
      breakdown,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// Get emission factors reference
exports.getEmissionFactors = (req, res) => {
  res.json({ emissionFactors, unit: "kg CO2 per unit (scaled by carbonScore)" });
};