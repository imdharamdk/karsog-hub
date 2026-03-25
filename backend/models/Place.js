const mongoose = require('mongoose');
const slugify = require('slugify');

const placeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, required: true },
    images: [{ url: String, publicId: String }],
    location: {
      address: String,
      latitude: Number,
      longitude: Number
    },
    bestTimeToVisit: String,
    travelTips: [String],
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

placeSchema.pre('save', function setSlug(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Place', placeSchema);
