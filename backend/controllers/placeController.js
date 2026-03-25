const Place = require('../models/Place');

const getPlaces = async (req, res, next) => {
  try {
    const { featured, q, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (featured) filter.featured = featured === 'true';
    if (q) filter.name = { $regex: q, $options: 'i' };

    const items = await Place.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Place.countDocuments(filter);
    res.json({ items, total });
  } catch (error) {
    next(error);
  }
};

const getPlaceBySlug = async (req, res, next) => {
  try {
    const place = await Place.findOne({ slug: req.params.slug });
    if (!place) {
      res.status(404);
      throw new Error('Place not found');
    }
    res.json(place);
  } catch (error) {
    next(error);
  }
};

const createPlace = async (req, res, next) => {
  try {
    const place = await Place.create(req.body);
    res.status(201).json(place);
  } catch (error) {
    next(error);
  }
};

const updatePlace = async (req, res, next) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) {
      res.status(404);
      throw new Error('Place not found');
    }
    Object.assign(place, req.body);
    const updated = await place.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deletePlace = async (req, res, next) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) {
      res.status(404);
      throw new Error('Place not found');
    }
    await place.deleteOne();
    res.json({ message: 'Place removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPlaces, getPlaceBySlug, createPlace, updatePlace, deletePlace };
