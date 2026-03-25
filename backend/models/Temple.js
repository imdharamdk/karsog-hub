const mongoose = require('mongoose');
const slugify = require('slugify');

const templeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, index: true },
    history: { type: String, required: true },
    religiousImportance: { type: String },
    timings: { type: String },
    festivals: [String],
    images: [{ url: String, publicId: String }],
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

templeSchema.pre('save', function setSlug(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

module.exports = mongoose.model('Temple', templeSchema);
