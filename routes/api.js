// Question 1: REST API for ProductCollection
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { validateProduct, buildQuery } = require('../utils/product');

const router = express.Router();

// GET /api/products            -> all products
// GET /api/products?sort=store_desc&store=S10
router.get('/', async (req, res, next) => {
  try {
    const { filter, sortBy } = buildQuery(req.query);
    const products = await Product.find(filter).sort(sortBy).lean();
    res.json(products);
  } catch (err) {
    next(err);
  }
});

// POST /api/products  -> insert a new product
router.post('/', async (req, res, next) => {
  try {
    const { data, errors, ok } = validateProduct(req.body);
    if (!ok) return res.status(400).json({ message: 'Validation failed', errors });

    const product = await Product.create(data);
    res.status(201).json(product);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'ProductCode already exists', errors: { ProductCode: 'ProductCode already exists' } });
    }
    next(err);
  }
});

// DELETE /api/products/:id  -> delete by MongoDB _id or by ProductCode (e.g. /api/products/A12)
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = mongoose.isValidObjectId(id)
      ? await Product.findByIdAndDelete(id)
      : await Product.findOneAndDelete({ ProductCode: id });

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
