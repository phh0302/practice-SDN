// npm run seed  -> inserts sample products (skips codes that already exist)
const mongoose = require('mongoose');
const Product = require('./models/Product');
const { parseDate } = require('./utils/product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ProductDB';

const samples = [
  ['A12', 'Product 1', '22/08/2023', 5000000, 1000, 'S10'],
  ['A13', 'Product 2', '01/09/2023', 3200000, 450, 'S10'],
  ['B20', 'Product 3', '15/07/2023', 7800000, 120, 'S20'],
  ['B21', 'Product 4', '10/10/2023', 1500000, 2300, 'S20'],
  ['C05', 'Product 5', '05/06/2023', 9900000, 75, 'S30'],
  ['A14', 'Product 6', '30/11/2023', 6400000, 600, 'S10']
];

(async () => {
  await mongoose.connect(MONGO_URI);
  for (const [code, name, date, price, qty, store] of samples) {
    await Product.updateOne(
      { ProductCode: code },
      { $setOnInsert: { ProductCode: code, ProductName: name, ProductDate: parseDate(date), ProductOriginPrice: price, Quantity: qty, ProductStoreCode: store } },
      { upsert: true }
    );
  }
  console.log('Seeded', samples.length, 'products into ProductCollection');
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
