# 🍕 Pizza Shop Application

A full-stack web application for managing a pizza restaurant's menu, orders, and customer relationships using Node.js, Express, MongoDB, and vanilla JavaScript.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Usage](#usage)
- [Technology Stack](#technology-stack)

## ✨ Features

### Customer Features
- 🍔 Browse pizza menu with filtering by category
- 🛒 Add items to cart and place orders
- 💰 Multiple payment options (UPI, Card, Cash)
- 📦 Track order status in real-time (polling every 5 seconds)
- 👤 User account management
- 📧 Customer registration and login

### Admin Features
- 👨‍💼 Admin dashboard with secure login
- 📊 Analytics (total orders, revenue, performance metrics)
- 🍕 Add/edit/delete pizzas from menu
- 🖼️ Upload pizza images
- 📋 View all customers and their orders
- ✏️ Update order status (Pending → Preparing → Delivery → Delivered/Cancelled)
- 🚫 Ban or delete customers

## 📁 Project Structure

```
pizza/
├── package.json           # Node dependencies and scripts
├── server.js              # Express server & MongoDB setup
├── README.md              # This file
├── pizza shop/
│   ├── index.html         # Main application UI
│   ├── script.js          # Frontend JavaScript logic
│   ├── style.css          # Styling
│   └── images/            # Static images (logo, icons, etc.)
├── uploads/               # User-uploaded pizza images
└── .env                   # Environment variables (create this)
```

## 📋 Prerequisites

Before you begin, ensure you have:
- **Node.js** (v14+) and **npm** installed
- **MongoDB Atlas** account (free tier available)
- A text editor or IDE (VS Code recommended)

## 🚀 Installation

1. **Clone or extract the project**
   ```bash
   cd pizza
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file** in the root directory:
   ```bash
   # .env
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/pizza?retryWrites=true&w=majority
   ```

   Replace `<username>`, `<password>`, and cluster details with your MongoDB Atlas credentials.

## ⚙️ Configuration

### MongoDB Setup
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string and update `.env`

### Admin Credentials
Default admin login (in `script.js`):
- **Username:** `admin`
- **Password:** `password123`

⚠️ **Change these in production!**

## ▶️ Running the Application

```bash
npm start
```

The server will run on `http://localhost:3000`

### Access the Application
- **Customer View:** `http://localhost:3000`
- **Admin Dashboard:** Click "Admin Login" button in the UI

## 🔌 API Endpoints

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:upi` - Get orders by customer UPI ID
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status

### Pizzas
- `GET /api/pizzas` - Get all pizzas
- `POST /api/pizzas` - Add new pizza (with image upload)
- `DELETE /api/pizzas/:id` - Delete pizza

### Customers
- `GET /api/customers` - Get all customers
- `DELETE /api/customers/:id` - Delete customer

## 💡 Usage

### For Customers
1. Browse the menu and filter by category
2. Add pizzas to cart
3. Proceed to checkout
4. Enter UPI ID and select payment method
5. Place order
6. Track your order status in real-time

### For Admin
1. Click "Admin Login" and enter credentials
2. **Dashboard:** View analytics (orders, revenue)
3. **Menu Management:** Add, edit, or delete pizzas with images
4. **Customer Management:** View all customers and their order history
5. **Order Management:** Update order status through customer cards

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas |
| **File Upload** | Multer |
| **Environment** | dotenv |

## 🐛 Troubleshooting

### Issue: "Failed to update order status"
- Check that order ID exists in MongoDB
- Verify PATCH endpoint is working: `curl -X PATCH http://localhost:3000/api/orders/id -H "Content-Type: application/json" -d '{"status":"Delivered"}'`

### Issue: MongoDB connection error
- Verify `.env` file has correct `MONGO_URI`
- Check MongoDB Atlas IP whitelist settings
- Ensure cluster is running

### Issue: Images not uploading
- Check that `uploads/` folder exists
- Verify multer configuration in `server.js`
- Check file permissions

## 📝 License

This project is provided as-is for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

---

**Last Updated:** March 11, 2026

git remote add origin https://github.com/NalavadeRasika/pizz.git
git branch -M main
git push -u origin maing