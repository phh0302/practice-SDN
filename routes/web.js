// Question 2 & 3: website (list, insert, delete, sort)
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { validateProduct, buildQuery } = require('../utils/product');

const router = express.Router();

async function renderList(req, res, { form = {}, errors = {}, status = 200 } = {}) {
  const store = req.query.store || '';
  const sort = req.query.sort || '';
  const { filter, sortBy } = buildQuery({ store, sort });

  const [products, stores, all] = await Promise.all([
    Product.find(filter).sort(sortBy).lean(),
    Product.distinct('ProductStoreCode'),
    Product.find({}).lean()
  ]);

  const stats = {
    total: all.length,
    quantity: all.reduce((s, p) => s + (p.Quantity || 0), 0),
    value: all.reduce((s, p) => s + (p.Quantity || 0) * (p.ProductOriginPrice || 0), 0),
    stores: stores.length
  };

  res.status(status).render('index', {
    products,
    stores: stores.sort().reverse(),
    store,
    sort,
    stats,
    form,
    errors,
    msg: req.query.msg || ''
  });
}

router.get('/', async (req, res, next) => {
  try {
    await renderList(req, res);
  } catch (err) {
    next(err);
  }
});

// Insert from website
router.post('/products', async (req, res, next) => {
  try {
    const { data, errors, ok } = validateProduct(req.body);
    if (!ok) return renderList(req, res, { form: req.body, errors, status: 400 });

    try {
      await Product.create(data);
    } catch (err) {
      if (err.code === 11000) {
        return renderList(req, res, { form: req.body, errors: { ProductCode: 'ProductCode already exists' }, status: 409 });
      }
      throw err;
    }
    res.redirect('/?msg=added');
  } catch (err) {
    next(err);
  }
});

// Delete from website
router.post('/products/:id/delete', async (req, res, next) => {
  try {
    if (mongoose.isValidObjectId(req.params.id)) await Product.findByIdAndDelete(req.params.id);
    const back = new URLSearchParams({ msg: 'deleted' });
    if (req.body.store) back.set('store', req.body.store);
    if (req.body.sort) back.set('sort', req.body.sort);
    res.redirect('/?' + back.toString());
  } catch (err) {
    next(err);
  }
});

module.exports = router;
