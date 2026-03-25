const Temple = require('../models/Temple');

const getTemples = async (req, res, next) => {
  try {
    const { featured, q, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (featured) filter.featured = featured === 'true';
    if (q) filter.name = { $regex: q, $options: 'i' };

    const items = await Temple.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Temple.countDocuments(filter);
    res.json({ items, total });
  } catch (error) {
    next(error);
  }
};

const getTempleBySlug = async (req, res, next) => {
  try {
    const temple = await Temple.findOne({ slug: req.params.slug });
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }
    res.json(temple);
  } catch (error) {
    next(error);
  }
};

const createTemple = async (req, res, next) => {
  try {
    const temple = await Temple.create(req.body);
    res.status(201).json(temple);
  } catch (error) {
    next(error);
  }
};

const updateTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }
    Object.assign(temple, req.body);
    const updated = await temple.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteTemple = async (req, res, next) => {
  try {
    const temple = await Temple.findById(req.params.id);
    if (!temple) {
      res.status(404);
      throw new Error('Temple not found');
    }
    await temple.deleteOne();
    res.json({ message: 'Temple removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTemples, getTempleBySlug, createTemple, updateTemple, deleteTemple };
