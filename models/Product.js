const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    ProductCode: { type: String, required: true, unique: true, trim: true },
    ProductName: { type: String, required: true, trim: true },
    ProductDate: { type: Date, required: true },
    ProductOriginPrice: { type: Number, required: true, min: 0 },
    Quantity: { type: Number, required: true, min: 0 },
    ProductStoreCode: { type: String, required: true, trim: true }
  },
  { versionKey: false }
);

// 3rd argument = exact collection name "ProductCollection"
module.exports = mongoose.model('Product', productSchema, 'ProductCollection');
