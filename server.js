/*
  Simple Node/Express example showing how to load connection string
  from a .env file using dotenv and connect to MongoDB Atlas.

  Run:
    npm init -y
    npm install express mongoose dotenv
    node server.js

  Make sure to add ".env" to your .gitignore file to avoid leaking credentials.
*/

import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';

dotenv.config(); // loads variables from .env into process.env

const app = express();
app.use(express.json());

// serve uploaded images
app.use('/uploads', express.static('uploads'));

// serve the pizza shop static files
app.use(express.static('pizza shop'));

// multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is not set in .env');
  process.exit(1);
}

mongoose.connect(uri)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('Mongo connection error', err));

// order model
const orderSchema = new mongoose.Schema({
  items: Array,
  total: Number,
  upi: String,
  timestamp: String,
  status: String
});
const Order = mongoose.model('Order', orderSchema);

// pizza model
const pizzaSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  desc: String,
  image: String // optional URL to display
});
const Pizza = mongoose.model('Pizza', pizzaSchema);

// customer model (optional but can store UPI/email etc)
const customerSchema = new mongoose.Schema({
  upi: String,
  orders: Array,
  totalSpent: Number,
});
const Customer = mongoose.model('Customer', customerSchema);

// orders endpoints
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().sort({ _id: -1 });
  res.json(orders);
});

// update order status
app.patch('/api/orders/:id', async (req, res) => {
  const update = {};
  if (req.body.status) update.status = req.body.status;
  const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

app.get('/api/orders/:upi', async (req, res) => {
  const orders = await Order.find({ upi: req.params.upi }).sort({ _id: -1 });
  res.json(orders);
});

app.post('/api/orders', async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  // update or create customer record
  const upi = order.upi;
  let cust = await Customer.findOne({ upi });
  if (!cust) {
    cust = new Customer({ upi, orders: [], totalSpent: 0 });
  }
  cust.orders.push(order);
  cust.totalSpent += order.total;
  await cust.save();
  res.status(201).json(order);
});

// pizzas endpoints
app.get('/api/pizzas', async (req, res) => {
  const pizzas = await Pizza.find();
  res.json(pizzas);
});

app.post('/api/pizzas', upload.single('image'), async (req, res) => {
  const pizzaData = {
    name: req.body.name,
    price: parseInt(req.body.price),
    category: req.body.category,
    desc: req.body.desc,
    image: req.file ? `/uploads/${req.file.filename}` : ''
  };
  const pizza = new Pizza(pizzaData);
  await pizza.save();
  res.status(201).json(pizza);
});

app.delete('/api/pizzas/:id', async (req, res) => {
  await Pizza.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

// customers endpoint
app.get('/api/customers', async (req, res) => {
  const customers = await Customer.find();
  res.json(customers);
});

// delete/ban customer
app.delete('/api/customers/:id', async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
