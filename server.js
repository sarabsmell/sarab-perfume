import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database file paths
const DB_FOLDER = path.join(__dirname, 'database');
const ORDERS_FILE = path.join(DB_FOLDER, 'orders.json');
const PRODUCTS_FILE = path.join(DB_FOLDER, 'products.json');

// Create database folder if it doesn't exist
if (!fs.existsSync(DB_FOLDER)) {
  fs.mkdirSync(DB_FOLDER);
}

// Initialize orders file if it doesn't exist
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
}

// Initialize products file if it doesn't exist
if (!fs.existsSync(PRODUCTS_FILE)) {
  const defaultProducts = [
    {
      id: 1,
      name: "عطر الياسمين",
      flavor: "Jasmine & Orange Blossom",
      price: 4.99,
      image: "/uploads/perfume-jasmine.jpg",
      color: "orange",
      description: "A timeless Tunisian classic. Pure jasmine from Nabeul gardens intertwined with delicate orange blossom."
    },
    {
      id: 2,
      name: "عطر البحر",
      flavor: "Mediterranean Sea Salt & Amber",
      price: 4.99,
      image: "/uploads/perfume-sea.jpg",
      color: "blue",
      description: "Inspired by the azure waters of Sidi Bou Said. Crisp sea breeze meets warm Tunisian amber."
    },
    {
      id: 3,
      name: "عطر العود",
      flavor: "Royal Oud & Saffron",
      price: 5.49,
      image: "/uploads/perfume-oud.jpg",
      color: "orange",
      description: "The essence of Tunisian royalty. Rare oud wood paired with precious saffron threads."
    },
    {
      id: 4,
      name: "عطر الورد",
      flavor: "Damask Rose & Musk",
      price: 5.49,
      image: "/uploads/perfume-rose.jpg",
      color: "blue",
      description: "Handpicked roses from the gardens of Carthage. Velvety petals embraced by soft white musk."
    },
    {
      id: 5,
      name: "عطر الصحراء",
      flavor: "Desert Sand & Frankincense",
      price: 4.99,
      image: "/uploads/perfume-desert.jpg",
      color: "orange",
      description: "The spirit of the Sahara captured in a bottle. Warm desert winds carry ancient frankincense."
    },
    {
      id: 6,
      name: "عطر الليل",
      flavor: "Night Blooming Tuberose & Sandalwood",
      price: 5.49,
      image: "/uploads/perfume-night.jpg",
      color: "blue",
      description: "Mysteries of Tunisian nights. Intoxicating tuberose unfolds under moonlight."
    }
  ];
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(defaultProducts, null, 2));
}

// Helper functions
function readOrders() {
  const data = fs.readFileSync(ORDERS_FILE, 'utf8');
  return JSON.parse(data);
}

function writeOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

function readProducts() {
  const data = fs.readFileSync(PRODUCTS_FILE, 'utf8');
  return JSON.parse(data);
}

// API Routes

// Get all products
app.get('/api/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});

// Get all orders
app.get('/api/orders', (req, res) => {
  const orders = readOrders();
  res.json(orders);
});

// Create new order
app.post('/api/orders', (req, res) => {
  const { 
    customer_name, 
    customer_email, 
    customer_phone,
    customer_address,
    customer_city,
    notes,
    items, 
    total 
  } = req.body;
  
  if (!customer_name || !customer_email || !items || !total) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const orders = readOrders();
  
  const newOrder = {
    id: orders.length + 1,
    order_number: `ORD-${Date.now()}`,
    customer: {
      name: customer_name,
      email: customer_email,
      phone: customer_phone || '',
      address: customer_address || '',
      city: customer_city || ''
    },
    notes: notes || '',
    items,
    total,
    status: 'pending',
    created_at: new Date().toISOString()
  };

  orders.push(newOrder);
  writeOrders(orders);

  console.log('\n╔════════════════════════════════════════╗');
  console.log('║         🌸 NEW ORDER RECEIVED! 🌸       ║');
  console.log('╠════════════════════════════════════════╣');
  console.log(`║ Order #: ${newOrder.order_number}`);
  console.log('╠════════════════════════════════════════╣');
  console.log('║ CUSTOMER DETAILS:');
  console.log(`║   Name:    ${newOrder.customer.name}`);
  console.log(`║   Email:   ${newOrder.customer.email}`);
  console.log(`║   Phone:   ${newOrder.customer.phone}`);
  console.log(`║   Address: ${newOrder.customer.address}`);
  console.log(`║   City:    ${newOrder.customer.city}`);
  if (newOrder.notes) {
    console.log(`║   Notes:   ${newOrder.notes}`);
  }
  console.log('╠════════════════════════════════════════╣');
  console.log('║ ITEMS:');
  newOrder.items.forEach(item => {
    console.log(`║   • ${item.name} x${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`);
  });
  console.log('╠════════════════════════════════════════╣');
  console.log(`║ TOTAL: $${newOrder.total.toFixed(2)}`);
  console.log(`║ DATE: ${new Date(newOrder.created_at).toLocaleString()}`);
  console.log('╚════════════════════════════════════════╝\n');

  res.status(201).json(newOrder);
});

// Update order status
app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const orders = readOrders();
  const orderIndex = orders.findIndex(o => o.id === parseInt(id));
  
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  orders[orderIndex].status = status;
  writeOrders(orders);

  res.json(orders[orderIndex]);
});

// Delete order
app.delete('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  
  const orders = readOrders();
  const filteredOrders = orders.filter(o => o.id !== parseInt(id));
  
  if (filteredOrders.length === orders.length) {
    return res.status(404).json({ error: 'Order not found' });
  }

  writeOrders(filteredOrders);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     🌸 سراب Perfume Server Running     ║');
  console.log('╠════════════════════════════════════════╣');
  console.log(`║ 📦 API: http://localhost:${PORT}`);
  console.log(`║ 📁 Orders: ${ORDERS_FILE}`);
  console.log(`║ 📁 Products: ${PRODUCTS_FILE}`);
  console.log('╠════════════════════════════════════════╣');
  console.log('║ Waiting for orders...                  ║');
  console.log('╚════════════════════════════════════════╝\n');
});
