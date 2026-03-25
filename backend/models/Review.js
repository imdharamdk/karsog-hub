const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    place: { type: mongoose.Schema.Types.ObjectId, ref: 'Place' },
    village: { type: mongoose.Schema.Types.ObjectId, ref: 'Village' },
    temple: { type: mongoose.Schema.Types.ObjectId, ref: 'Temple' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: true }
);

reviewSchema.index({ user: 1, product: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Review', reviewSchema);
