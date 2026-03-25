const Review = require('../models/Review');
const Product = require('../models/Product');

const addReview = async (req, res, next) => {
  try {
    const { productId, rating, comment } = req.body;
    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      comment
    });

    const productReviews = await Review.find({ product: productId });
    const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    await Product.findByIdAndUpdate(productId, {
      rating: Number(avg.toFixed(1)),
      reviewCount: productReviews.length
    });

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

module.exports = { addReview };
