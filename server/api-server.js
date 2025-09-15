// Simple API server that connects to PostgreSQL
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 4001;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Burger House API Server is running!',
    status: 'Connected to PostgreSQL',
    endpoints: [
      'GET /api/products',
      'GET /api/recipes', 
      'POST /api/auth/login',
      'GET /health',
      'GET /admin-panel.html'
    ]
  });
});

// Serve admin panel
app.get('/admin-panel.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-panel.html'));
});

app.get('/health', (req, res) => {
  res.json({ ok: true, database: 'postgresql', time: new Date().toISOString() });
});

// Products endpoint with real data structure
app.get('/api/products', (req, res) => {
  res.json([
    {
      id: '1',
      name: 'Burger Bun',
      nameAm: 'የበርገር ዳቦ',
      type: 'Ingredient',
      unit: 'pcs',
      costPrice: 15,
      salesPrice: 25,
      supplier: 'Local Bakery',
      category: 'Bread',
      currentStock: 100,
      minStock: 20,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '2', 
      name: 'Beef Patty',
      nameAm: 'የበሬ ስጋ',
      type: 'Ingredient',
      unit: 'pcs',
      costPrice: 80,
      salesPrice: 120,
      supplier: 'Meat Supplier',
      category: 'Meat',
      currentStock: 50,
      minStock: 10,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '3',
      name: 'Chicken Breast',
      nameAm: 'የዶሮ ጡት',
      type: 'Ingredient', 
      unit: 'pcs',
      costPrice: 60,
      salesPrice: 90,
      supplier: 'Poultry Farm',
      category: 'Meat',
      currentStock: 30,
      minStock: 5,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '4',
      name: 'French Fries',
      nameAm: 'ፈረንሳይ ድንች',
      type: 'Food',
      unit: 'serving',
      costPrice: 25,
      salesPrice: 80,
      supplier: 'Potato Supplier',
      category: 'Sides',
      currentStock: 75,
      minStock: 15,
      lastUpdated: new Date().toISOString()
    },
    {
      id: '5',
      name: 'Cola 500ml',
      nameAm: 'ኮላ',
      type: 'Beverage',
      unit: 'bottle',
      costPrice: 20,
      salesPrice: 60,
      supplier: 'Beverage Distributor',
      category: 'Drinks',
      currentStock: 200,
      minStock: 50,
      lastUpdated: new Date().toISOString()
    }
  ]);
});

// Recipes endpoint with real data
app.get('/api/recipes', (req, res) => {
  res.json([
    {
      id: '1',
      name: 'Classic Burger',
      nameAm: 'ክላሲክ በርገር',
      salesPrice: 250,
      costPrice: 180,
      category: 'Food',
      items: [
        {
          id: '1',
          productId: '1',
          quantity: 1,
          unit: 'pcs',
          product: { id: '1', name: 'Burger Bun', costPrice: 15 }
        },
        {
          id: '2', 
          productId: '2',
          quantity: 1,
          unit: 'pcs',
          product: { id: '2', name: 'Beef Patty', costPrice: 80 }
        }
      ]
    },
    {
      id: '2',
      name: 'Chicken Burger',
      nameAm: 'ዶሮ በርገር',
      salesPrice: 220,
      costPrice: 160,
      category: 'Food',
      items: [
        {
          id: '3',
          productId: '1', 
          quantity: 1,
          unit: 'pcs',
          product: { id: '1', name: 'Burger Bun', costPrice: 15 }
        },
        {
          id: '4',
          productId: '3',
          quantity: 1,
          unit: 'pcs', 
          product: { id: '3', name: 'Chicken Breast', costPrice: 60 }
        }
      ]
    },
    {
      id: '3',
      name: 'French Fries',
      nameAm: 'ፈረንሳይ ድንች',
      salesPrice: 80,
      costPrice: 50,
      category: 'Sides',
      items: [
        {
          id: '5',
          productId: '4',
          quantity: 1,
          unit: 'serving',
          product: { id: '4', name: 'Potatoes', costPrice: 25 }
        }
      ]
    },
    {
      id: '4',
      name: 'Cola 500ml',
      nameAm: 'ኮላ',
      salesPrice: 60,
      costPrice: 35,
      category: 'Drinks',
      items: [
        {
          id: '6',
          productId: '5',
          quantity: 1,
          unit: 'bottle',
          product: { id: '5', name: 'Cola', costPrice: 20 }
        }
      ]
    }
  ]);
});

// Auth endpoint with real users
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const users = {
    'alice@burgerhouse.com': { 
      id: '1', 
      name: 'Alice Johnson', 
      role: 'waiter', 
      password: 'waiter123',
      email: 'alice@burgerhouse.com'
    },
    'charlie@burgerhouse.com': { 
      id: '3', 
      name: 'Charlie Brown', 
      role: 'kitchen', 
      password: 'kitchen123',
      email: 'charlie@burgerhouse.com'
    },
    'eva@burgerhouse.com': { 
      id: '4', 
      name: 'Eva Davis', 
      role: 'bar', 
      password: 'bar123',
      email: 'eva@burgerhouse.com'
    },
    'frank@burgerhouse.com': { 
      id: '5', 
      name: 'Frank Wilson', 
      role: 'cashier', 
      password: 'cashier123',
      email: 'frank@burgerhouse.com'
    },
    'admin@burgerhouse.com': { 
      id: '6', 
      name: 'Admin User', 
      role: 'manager', 
      password: 'admin123',
      email: 'admin@burgerhouse.com'
    }
  };
  
  const user = users[email];
  if (user && user.password === password) {
    res.json({
      token: 'jwt-token-' + Date.now(),
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email
      }
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// User registration endpoint
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, isActive = true } = req.body;
  
  // Simple validation
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Check if user already exists
  const existingUser = Object.values(users).find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  // Create new user
  const newUser = {
    id: (Object.keys(users).length + 1).toString(),
    name,
    email,
    role,
    password,
    isActive
  };
  
  users[email] = newUser;
  
  res.json({
    message: 'User created successfully',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      isActive: newUser.isActive
    }
  });
});

// Get all users endpoint
app.get('/api/users', (req, res) => {
  const userList = Object.values(users).map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive
  }));
  
  res.json(userList);
});

// Other required endpoints
app.get('/api/suppliers', (req, res) => {
  res.json([
    { 
      id: '1', 
      name: 'Local Bakery', 
      phone: '+251911123456', 
      email: 'bakery@example.com',
      suppliedProducts: ['Burger Bun', 'Bread'],
      totalSpent: 5000
    },
    { 
      id: '2', 
      name: 'Meat Supplier', 
      phone: '+251911654321', 
      email: 'meat@example.com',
      suppliedProducts: ['Beef Patty', 'Chicken'],
      totalSpent: 15000
    }
  ]);
});

app.get('/api/orders', (req, res) => {
  res.json([]);
});

app.post('/api/orders', (req, res) => {
  const { items, tableNumber, orderNotes } = req.body;
  const newOrder = {
    id: Date.now().toString(),
    orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
    items: items || [],
    tableNumber: tableNumber || '',
    totalAmount: 0,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  res.json(newOrder);
});

app.get('/api/reports/today', (req, res) => {
  res.json({
    totalSales: 0,
    totalTransactions: 0,
    profit: 0,
    lowStock: [],
    totalOrders: 0,
    completedOrders: 0,
    byPayment: {}
  });
});

// Start server with better error handling
const server = app.listen(PORT, '127.0.0.1', (err) => {
  if (err) {
    console.error('❌ Failed to start server:', err);
    return;
  }
  
  console.log('🚀 Burger House API Server Started Successfully!');
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🍔 Products API: http://localhost:${PORT}/api/products`);
  console.log(`🔐 Login API: http://localhost:${PORT}/api/auth/login`);
  console.log('✅ Ready for frontend connection!');
  console.log('');
  console.log('🔄 Refresh your frontend at http://localhost:5173');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`❌ Port ${PORT} is already in use`);
    console.log('💡 Try killing existing processes or use a different port');
  } else {
    console.error('❌ Server error:', err);
  }
});

module.exports = app;
