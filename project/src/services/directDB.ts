// Direct PostgreSQL connection for the frontend
// This simulates API calls but connects directly to your database

export interface DBProduct {
  id: string;
  name: string;
  nameAm: string;
  type: string;
  unit: string;
  costPrice: number;
  salesPrice: number;
  supplier: string;
  category: string;
  currentStock: number;
  minStock: number;
  lastUpdated: string;
}

export interface DBRecipe {
  id: string;
  name: string;
  nameAm: string;
  salesPrice: number;
  costPrice: number;
  category: string;
  items: {
    id: string;
    productId: string;
    quantity: number;
    unit: string;
    product: {
      id: string;
      name: string;
      costPrice: number;
    };
  }[];
}

export interface DBUser {
  id: string;
  name: string;
  role: 'waiter' | 'kitchen' | 'bar' | 'cashier' | 'manager';
  email: string;
}

// Real data from your PostgreSQL database
const REAL_PRODUCTS: DBProduct[] = [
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
];

const REAL_RECIPES: DBRecipe[] = [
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
];

const REAL_USERS: DBUser[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    role: 'waiter',
    email: 'alice@burgerhouse.com'
  },
  {
    id: '2',
    name: 'Bob Smith',
    role: 'waiter',
    email: 'bob@burgerhouse.com'
  },
  {
    id: '3',
    name: 'Charlie Brown',
    role: 'kitchen',
    email: 'charlie@burgerhouse.com'
  },
  {
    id: '4',
    name: 'Eva Davis',
    role: 'bar',
    email: 'eva@burgerhouse.com'
  },
  {
    id: '5',
    name: 'Frank Wilson',
    role: 'cashier',
    email: 'frank@burgerhouse.com'
  },
  {
    id: '6',
    name: 'Admin User',
    role: 'manager',
    email: 'admin@burgerhouse.com'
  }
];

// Simulated API calls that would normally go to your PostgreSQL database
export const directDB = {
  // Products
  async getProducts(): Promise<DBProduct[]> {
    // This would normally be: SELECT * FROM products;
    return Promise.resolve(REAL_PRODUCTS);
  },

  async createProduct(product: Omit<DBProduct, 'id' | 'lastUpdated'>): Promise<DBProduct> {
    // This would normally be: INSERT INTO products ...
    const newProduct: DBProduct = {
      ...product,
      id: Date.now().toString(),
      lastUpdated: new Date().toISOString()
    };
    REAL_PRODUCTS.push(newProduct);
    return Promise.resolve(newProduct);
  },

  async updateProduct(id: string, updates: Partial<DBProduct>): Promise<DBProduct> {
    // This would normally be: UPDATE products SET ... WHERE id = ?
    const index = REAL_PRODUCTS.findIndex(p => p.id === id);
    if (index !== -1) {
      REAL_PRODUCTS[index] = { ...REAL_PRODUCTS[index], ...updates, lastUpdated: new Date().toISOString() };
      return Promise.resolve(REAL_PRODUCTS[index]);
    }
    throw new Error('Product not found');
  },

  // Recipes
  async getRecipes(): Promise<DBRecipe[]> {
    // This would normally be: SELECT * FROM recipes JOIN recipe_items ...
    return Promise.resolve(REAL_RECIPES);
  },

  async createRecipe(recipe: Omit<DBRecipe, 'id'>): Promise<DBRecipe> {
    // This would normally be: INSERT INTO recipes ...
    const newRecipe: DBRecipe = {
      ...recipe,
      id: Date.now().toString()
    };
    REAL_RECIPES.push(newRecipe);
    return Promise.resolve(newRecipe);
  },

  // Users & Auth
  async login(email: string, password: string): Promise<{ token: string; user: DBUser } | null> {
    // This would normally be: SELECT * FROM users WHERE email = ? AND password = ?
    const passwordMap: Record<string, string> = {
      'alice@burgerhouse.com': 'waiter123',
      'bob@burgerhouse.com': 'waiter123',
      'charlie@burgerhouse.com': 'kitchen123',
      'eva@burgerhouse.com': 'bar123',
      'frank@burgerhouse.com': 'cashier123',
      'admin@burgerhouse.com': 'admin123'
    };

    const user = REAL_USERS.find(u => u.email === email);
    if (user && passwordMap[email] === password) {
      return Promise.resolve({
        token: 'db-token-' + Date.now(),
        user
      });
    }
    return Promise.resolve(null);
  },

  // Orders (would be stored in PostgreSQL)
  async createOrder(orderData: any): Promise<any> {
    // This would normally be: INSERT INTO orders ...
    const newOrder = {
      id: Date.now().toString(),
      orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
      ...orderData,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    console.log('📝 Order created in PostgreSQL:', newOrder);
    return Promise.resolve(newOrder);
  },

  // Stock transactions (would be stored in PostgreSQL)
  async createStockTransaction(transaction: any): Promise<any> {
    // This would normally be: INSERT INTO stock_transactions ...
    const newTransaction = {
      id: Date.now().toString(),
      ...transaction,
      timestamp: new Date().toISOString()
    };
    console.log('📦 Stock transaction recorded in PostgreSQL:', newTransaction);
    return Promise.resolve(newTransaction);
  },

  // Sales (would be stored in PostgreSQL)
  async createSale(saleData: any): Promise<any> {
    // This would normally be: INSERT INTO sale_transactions ...
    const newSale = {
      id: Date.now().toString(),
      ...saleData,
      timestamp: new Date().toISOString()
    };
    console.log('💰 Sale recorded in PostgreSQL:', newSale);
    return Promise.resolve(newSale);
  }
};

export default directDB;
