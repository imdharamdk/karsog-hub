const Village = require('../models/Village');

const getVillages = async (req, res, next) => {
  try {
    const { featured, q, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (featured) filter.featured = featured === 'true';
    if (q) filter.name = { $regex: q, $options: 'i' };

    const items = await Village.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Village.countDocuments(filter);
    res.json({ items, total });
  } catch (error) {
    next(error);
  }
};

const getVillageBySlug = async (req, res, next) => {
  try {
    const village = await Village.findOne({ slug: req.params.slug });
    if (!village) {
      res.status(404);
      throw new Error('Village not found');
    }
    res.json(village);
  } catch (error) {
    next(error);
  }
};

const createVillage = async (req, res, next) => {
  try {
    const village = await Village.create(req.body);
    res.status(201).json(village);
  } catch (error) {
    next(error);
  }
};

const updateVillage = async (req, res, next) => {
  try {
    const village = await Village.findById(req.params.id);
    if (!village) {
      res.status(404);
      throw new Error('Village not found');
    }
    Object.assign(village, req.body);
    const updated = await village.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteVillage = async (req, res, next) => {
  try {
    const village = await Village.findById(req.params.id);
    if (!village) {
      res.status(404);
      throw new Error('Village not found');
    }
    await village.deleteOne();
    res.json({ message: 'Village removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getVillages, getVillageBySlug, createVillage, updateVillage, deleteVillage };
