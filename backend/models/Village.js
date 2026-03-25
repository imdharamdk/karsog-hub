const mongoose = require('mongoose');
const slugify = require('slugify');

const villageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String },
    population: { type: Number },
    mainCrops: [String],
    culture: [String],
    images: [{ url: String, publicId: String }],
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

villageSchema.pre('save', function setSlug(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Village', villageSchema);
