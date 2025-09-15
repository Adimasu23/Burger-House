import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
  Product, Recipe, Supplier, StockTransaction, SaleTransaction, PurchaseOrder, Language,
  Order, User, Notification, OrderStatus
} from '../types';
import { directDB, DBProduct, DBRecipe, DBUser } from '../services/directDB';
import toast from 'react-hot-toast';

// Convert DB types to app types
const convertDBProduct = (dbProduct: DBProduct): Product => ({
  ...dbProduct,
  id: dbProduct.id,
  name: dbProduct.name,
  nameAm: dbProduct.nameAm,
  type: dbProduct.type as any,
  unit: dbProduct.unit,
  costPrice: dbProduct.costPrice,
  salesPrice: dbProduct.salesPrice,
  supplier: dbProduct.supplier,
  category: dbProduct.category,
  currentStock: dbProduct.currentStock,
  minStock: dbProduct.minStock,
  lastUpdated: dbProduct.lastUpdated
});

const convertDBRecipe = (dbRecipe: DBRecipe): Recipe => ({
  ...dbRecipe,
  id: dbRecipe.id,
  name: dbRecipe.name,
  nameAm: dbRecipe.nameAm,
  salesPrice: dbRecipe.salesPrice,
  costPrice: dbRecipe.costPrice,
  category: dbRecipe.category,
  items: dbRecipe.items.map(item => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    unit: item.unit
  }))
});

const convertDBUser = (dbUser: DBUser): User => ({
  ...dbUser,
  id: dbUser.id,
  name: dbUser.name,
  role: dbUser.role,
  email: dbUser.email,
  password: 'hidden', // Don't expose passwords
  isActive: true
});

export const useStoreDB = () => {
  // Local storage for offline caching and non-DB data
  const [stockTransactions, setStockTransactions] = useLocalStorage<StockTransaction[]>('burger-house-stock-transactions', []);
  const [saleTransactions, setSaleTransactions] = useLocalStorage<SaleTransaction[]>('burger-house-sale-transactions', []);
  const [purchaseOrders, setPurchaseOrders] = useLocalStorage<PurchaseOrder[]>('burger-house-purchase-orders', []);
  const [language, setLanguage] = useLocalStorage<Language>('burger-house-language', 'en');
  const [orders, setOrders] = useLocalStorage<Order[]>('burger-house-orders', []);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('burger-house-notifications', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('burger-house-current-user', null);

  // Database-backed state
  const [products, setProducts] = useState<Product[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useLocalStorage<string>('burger-house-last-sync', '');

  // Load data from database
  const loadFromDB = useCallback(async () => {
    setIsLoading(true);
    try {
      // Load products from PostgreSQL
      const dbProducts = await directDB.getProducts();
      setProducts(dbProducts.map(convertDBProduct));

      // Load recipes from PostgreSQL
      const dbRecipes = await directDB.getRecipes();
      setRecipes(dbRecipes.map(convertDBRecipe));

      // Mock suppliers (would come from DB)
      setSuppliers([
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

      // Mock users (would come from DB)
      setUsers([
        convertDBUser({ id: '1', name: 'Alice Johnson', role: 'waiter', email: 'alice@burgerhouse.com' }),
        convertDBUser({ id: '2', name: 'Bob Smith', role: 'waiter', email: 'bob@burgerhouse.com' }),
        convertDBUser({ id: '3', name: 'Charlie Brown', role: 'kitchen', email: 'charlie@burgerhouse.com' }),
        convertDBUser({ id: '4', name: 'Eva Davis', role: 'bar', email: 'eva@burgerhouse.com' }),
        convertDBUser({ id: '5', name: 'Frank Wilson', role: 'cashier', email: 'frank@burgerhouse.com' }),
        convertDBUser({ id: '6', name: 'Admin User', role: 'manager', email: 'admin@burgerhouse.com' })
      ]);

      setLastSync(new Date().toISOString());
      toast.success('Data loaded from PostgreSQL database');
    } catch (error) {
      console.error('Failed to load from database:', error);
      toast.error('Failed to load data from database');
    } finally {
      setIsLoading(false);
    }
  }, [setLastSync]);

  // Load data on component mount
  useEffect(() => {
    loadFromDB();
  }, [loadFromDB]);

  // Calculate recipe cost prices
  const calculateRecipeCostPrice = useCallback((recipe: Recipe): number => {
    return recipe.items.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return total + (product.costPrice * item.quantity);
      }
      return total;
    }, 0);
  }, [products]);

  // Update recipe cost prices
  const updateRecipeCostPrices = useCallback(() => {
    setRecipes(prevRecipes => 
      prevRecipes.map(recipe => ({
        ...recipe,
        costPrice: calculateRecipeCostPrice(recipe)
      }))
    );
  }, [calculateRecipeCostPrice]);

  // Update recipe cost prices when products change
  useEffect(() => {
    updateRecipeCostPrices();
  }, [products, updateRecipeCostPrices]);

  // Stock operations (saves to PostgreSQL)
  const addStockTransaction = useCallback(async (transaction: Omit<StockTransaction, 'id' | 'timestamp'>) => {
    const newTransaction: StockTransaction = {
      ...transaction,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };

    // Update local storage immediately
    setStockTransactions(prev => [...prev, newTransaction]);
    setProducts(prev => prev.map(product => 
      product.id === transaction.productId
        ? {
            ...product,
            currentStock: transaction.type === 'in' 
              ? product.currentStock + transaction.quantity
              : product.currentStock - transaction.quantity,
            lastUpdated: new Date().toISOString(),
          }
        : product
    ));

    // Save to PostgreSQL database
    try {
      await directDB.createStockTransaction(newTransaction);
      const product = products.find(p => p.id === transaction.productId);
      toast.success(`${transaction.type === 'in' ? 'Added' : 'Removed'} ${transaction.quantity}${transaction.unit} ${product?.name} (saved to DB)`);
    } catch (error) {
      console.error('Failed to save stock transaction:', error);
      toast.error('Failed to save to database');
    }
  }, [setStockTransactions, setProducts, products]);

  // Sales operations (saves to PostgreSQL)
  const processSale = useCallback(async (items: { recipeId: string; quantity: number }[], paymentMethod: 'cash' | 'card') => {
    const saleItems = items.map(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return {
        recipeId: item.recipeId,
        quantity: item.quantity,
        unitPrice: recipe?.salesPrice || 0,
      };
    });

    const total = saleItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    const saleTransaction: SaleTransaction = {
      id: Date.now().toString(),
      items: saleItems,
      total,
      timestamp: new Date().toISOString(),
      paymentMethod,
    };

    // Update local storage immediately
    setSaleTransactions(prev => [...prev, saleTransaction]);

    // Reduce stock for recipe ingredients
    items.forEach(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      if (recipe) {
        recipe.items.forEach(ingredient => {
          addStockTransaction({
            productId: ingredient.productId,
            type: 'out',
            quantity: ingredient.quantity * item.quantity,
            unit: ingredient.unit,
            reason: `Sale: ${recipe.name} x${item.quantity}`,
          });
        });
      }
    });

    // Save to PostgreSQL database
    try {
      await directDB.createSale(saleTransaction);
      toast.success(`Sale completed: ${total} ETB (saved to DB)`);
    } catch (error) {
      console.error('Failed to save sale:', error);
      toast.error('Failed to save to database');
    }
    
    return saleTransaction;
  }, [recipes, setSaleTransactions, addStockTransaction]);

  // Get low stock products
  const getLowStockProducts = useCallback(() => {
    return products.filter(product => product.currentStock <= product.minStock);
  }, [products]);

  // Get today's sales
  const getTodaysSales = useCallback(() => {
    const today = new Date().toDateString();
    return saleTransactions.filter(sale => 
      new Date(sale.timestamp).toDateString() === today
    );
  }, [saleTransactions]);

  // Get sales total for today
  const getTodaysSalesTotal = useCallback(() => {
    return getTodaysSales().reduce((total, sale) => total + sale.total, 0);
  }, [getTodaysSales]);

  // Get profit for today
  const getTodaysProfit = useCallback(() => {
    const todaysSales = getTodaysSales();
    return todaysSales.reduce((totalProfit, sale) => {
      const saleProfit = sale.items.reduce((profit, item) => {
        const recipe = recipes.find(r => r.id === item.recipeId);
        if (recipe) {
          const costPrice = calculateRecipeCostPrice(recipe);
          return profit + ((item.unitPrice - costPrice) * item.quantity);
        }
        return profit;
      }, 0);
      return totalProfit + saleProfit;
    }, 0);
  }, [getTodaysSales, recipes, calculateRecipeCostPrice]);

  // Notifications
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      read: false,
    };

    setNotifications(prev => [...prev, newNotification]);
  }, [setNotifications]);

  // Order management functions (saves to PostgreSQL)
  const createOrder = useCallback(async (items: { recipeId: string; quantity: number; notes?: string }[], tableNumber?: string, orderNotes?: string, currentUser?: User) => {
    const orderItems = items.map(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return {
        id: `${Date.now()}-${item.recipeId}`,
        recipeId: item.recipeId,
        quantity: item.quantity,
        unitPrice: recipe?.salesPrice || 0,
        station: recipe?.category === 'Drinks' ? 'bar' as const : 'kitchen' as const,
        status: 'pending' as OrderStatus,
        notes: item.notes,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    const newOrder: Order = {
      id: Date.now().toString(),
      orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
      waiterId: currentUser?.id || '',
      waiterName: currentUser?.name || '',
      tableNumber: tableNumber || '',
      items: orderItems,
      totalAmount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      kitchenStatus: orderItems.some(item => item.station === 'kitchen') ? 'pending' : 'completed',
      barStatus: orderItems.some(item => item.station === 'bar') ? 'pending' : 'completed',
      notes: orderNotes || '',
    };

    // Update local storage immediately
    setOrders(prev => [...prev, newOrder]);

    // Save to PostgreSQL database
    try {
      await directDB.createOrder({
        items: orderItems,
        tableNumber,
        orderNotes,
        waiterId: currentUser?.id,
        totalAmount
      });
      toast.success(language === 'en' ? `Order ${newOrder.orderNumber} created (saved to DB)` : `ትዕዛዝ ${newOrder.orderNumber} ተፈጠረ (በDB ተቀምጧል)`);
    } catch (error) {
      console.error('Failed to save order:', error);
      toast.error('Failed to save to database');
    }

    return newOrder;
  }, [recipes, language, setOrders]);

  const acceptOrder = useCallback((orderId: string, station: 'kitchen' | 'bar') => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const updatedOrder = {
          ...order,
          [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: 'accepted' as OrderStatus,
        };
        
        if (updatedOrder.kitchenStatus === 'accepted' && updatedOrder.barStatus === 'accepted') {
          updatedOrder.status = 'accepted';
        }
        
        return updatedOrder;
      }
      return order;
    }));

    addNotification({
      type: 'order-accepted',
      title: language === 'en' ? 'Order Accepted' : 'ትዕዛዝ ተቀባይነት አግኝቷል',
      message: language === 'en' 
        ? `${station} accepted your order`
        : `${station === 'kitchen' ? 'ኩሽና' : 'ባር'} ትዕዛዝዎን ተቀብሏል`,
      targetRole: 'waiter',
      orderId,
    });

    toast.success(language === 'en' ? 'Order accepted' : 'ትዕዛዝ ተቀባይነት አግኝቷል');
  }, [setOrders, addNotification, language]);

  const completeOrderStation = useCallback((orderId: string, station: 'kitchen' | 'bar') => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const updatedOrder = {
          ...order,
          [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: 'completed' as OrderStatus,
        };
        
        if (updatedOrder.kitchenStatus === 'completed' && updatedOrder.barStatus === 'completed') {
          updatedOrder.status = 'ready-for-billing';
          
          addNotification({
            type: 'order-completed',
            title: language === 'en' ? 'Order Ready for Billing' : 'ትዕዛዝ ለክፍያ ዝግጁ',
            message: language === 'en' 
              ? `Order ${order.orderNumber} is ready`
              : `ትዕዛዝ ${order.orderNumber} ዝግጁ ነው`,
            targetRole: 'cashier',
            orderId,
          });
        }
        
        return updatedOrder;
      }
      return order;
    }));

    toast.success(language === 'en' ? `${station} order completed` : `${station === 'kitchen' ? 'ኩሽና' : 'ባር'} ትዕዛዝ ተጠናቋል`);
  }, [setOrders, addNotification, language]);

  const finalizeOrder = useCallback(async (orderId: string, paymentMethod: 'cash' | 'card') => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const saleItems = order.items.map(item => ({
      recipeId: item.recipeId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    }));

    const saleTransaction: SaleTransaction = {
      id: Date.now().toString(),
      items: saleItems,
      total: order.totalAmount,
      timestamp: new Date().toISOString(),
      paymentMethod,
      orderId: order.id,
      orderNumber: order.orderNumber,
      waiterId: order.waiterId,
    };

    setSaleTransactions(prev => [...prev, saleTransaction]);
    setOrders(prev => prev.map(o => 
      o.id === orderId ? { ...o, status: 'billed' as OrderStatus } : o
    ));

    // Reduce stock for recipe ingredients
    order.items.forEach(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      if (recipe) {
        recipe.items.forEach(ingredient => {
          addStockTransaction({
            productId: ingredient.productId,
            type: 'out',
            quantity: ingredient.quantity * item.quantity,
            unit: ingredient.unit,
            reason: `Sale: ${recipe.name} x${item.quantity} (Order ${order.orderNumber})`,
          });
        });
      }
    });

    // Save to PostgreSQL database
    try {
      await directDB.createSale(saleTransaction);
      toast.success(language === 'en' ? `Order ${order.orderNumber} billed: ${order.totalAmount} ETB (saved to DB)` : `ትዕዛዝ ${order.orderNumber} ተከፍሏል: ${order.totalAmount} ብር (በDB ተቀምጧል)`);
    } catch (error) {
      console.error('Failed to save sale:', error);
      toast.error('Failed to save to database');
    }

    return saleTransaction;
  }, [orders, setSaleTransactions, setOrders, recipes, addStockTransaction, language]);

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications(prev => prev.map(notification =>
      notification.id === notificationId
        ? { ...notification, read: true }
        : notification
    ));
  }, [setNotifications]);

  // Login function using database
  const loginWithDB = useCallback(async (email: string, password: string) => {
    try {
      const result = await directDB.login(email, password);
      if (result) {
        const user = convertDBUser(result.user);
        setCurrentUser(user);
        localStorage.setItem('authToken', result.token);
        localStorage.setItem('currentUser', JSON.stringify(user));
        toast.success(`Welcome back, ${user.name}! (Connected to PostgreSQL)`);
        return user;
      } else {
        toast.error('Invalid credentials');
        return null;
      }
    } catch (error) {
      console.error('Login failed:', error);
      toast.error('Login failed');
      return null;
    }
  }, [setCurrentUser]);

  return {
    // Data
    products,
    recipes,
    suppliers,
    stockTransactions,
    saleTransactions,
    purchaseOrders,
    language,
    orders,
    users,
    notifications,
    currentUser,

    // Database state
    isLoading,
    lastSync,

    // Setters
    setProducts,
    setRecipes,
    setSuppliers,
    setStockTransactions,
    setSaleTransactions,
    setPurchaseOrders,
    setLanguage,
    setOrders,
    setUsers,
    setNotifications,
    setCurrentUser,

    // Actions
    addStockTransaction,
    processSale,
    updateRecipeCostPrices,
    createOrder,
    acceptOrder,
    completeOrderStation,
    finalizeOrder,
    markNotificationRead,
    loadFromDB,
    loginWithDB,

    // Computed values
    getLowStockProducts,
    getTodaysSales,
    getTodaysSalesTotal,
    getTodaysProfit,
    calculateRecipeCostPrice,
  };
};
