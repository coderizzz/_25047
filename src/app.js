const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const morgan = require('morgan');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();

app.use(express.json());
app.use(morgan('dev'));

const urlRoutes = require('./routes/urlRoutes');
app.use('/', urlRoutes);

app.get('/', (req, res) => {
  res.send('URL Shortener API running...');
});

const PORT = process.env.PORT || 3000;
const mongoURI = process.env.MONGO_URI;

console.log('MongoDB URI from env:', mongoURI);

if (!mongoURI) {
  console.error('MongoDB connection URI not found in environment variables.');
  process.exit(1);
}

mongoose.connect(mongoURI)
.then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

module.exports = app;
