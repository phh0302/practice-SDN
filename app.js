const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { formatPrice, formatDate } = require('./utils/product');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ProductDB';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// helpers available in every view
app.locals.formatPrice = formatPrice;
app.locals.formatDate = formatDate;

app.use('/api/products', require('./routes/api')); // Question 1: REST API
app.use('/', require('./routes/web'));              // Question 2 & 3: website

// API 404 / errors as JSON, web errors as text
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));
app.use((req, res) => res.status(404).send('Page not found'));
app.use((err, req, res, next) => {
  console.error(err);
  if (req.originalUrl.startsWith('/api')) {
    const status = err.type === 'entity.parse.failed' ? 400 : 500;
    return res.status(status).json({ message: err.message });
  }
  res.status(500).send('Something went wrong: ' + err.message);
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB:', MONGO_URI);
    app.listen(PORT, () => console.log(`Product module running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Cannot connect to MongoDB:', err.message);
    process.exit(1);
  });
