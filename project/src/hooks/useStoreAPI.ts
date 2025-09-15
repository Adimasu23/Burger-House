import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
  Product, Recipe, Supplier, StockTransaction, SaleTransaction, PurchaseOrder, Language,
  Order, User, Notification, OrderStatus
} from '../types';
import { initialProducts, initialRecipes, initialSuppliers, initialUsers, initialOrders } from '../data/initialData';
import { productsAPI, recipesAPI, suppliersAPI, stockAPI, ordersAPI, salesAPI, reportsAPI } from '../services/api';
import { socketService } from '../services/socket';
import toast from 'react-hot-toast';

export const useStoreAPI = () => {
  // Local storage for offline caching
  const [products, setProducts] = useLocalStorage<Product[]>('burger-house-products', initialProducts);
  const [recipes, setRecipes] = useLocalStorage<Recipe[]>('burger-house-recipes', initialRecipes);
  const [suppliers, setSuppliers] = useLocalStorage<Supplier[]>('burger-house-suppliers', initialSuppliers);
  const [stockTransactions, setStockTransactions] = useLocalStorage<StockTransaction[]>('burger-house-stock-transactions', []);
  const [saleTransactions, setSaleTransactions] = useLocalStorage<SaleTransaction[]>('burger-house-sale-transactions', []);
  const [purchaseOrders, setPurchaseOrders] = useLocalStorage<PurchaseOrder[]>('burger-house-purchase-orders', []);
  const [language, setLanguage] = useLocalStorage<Language>('burger-house-language', 'en');
  const [orders, setOrders] = useLocalStorage<Order[]>('burger-house-orders', initialOrders);
  const [users, setUsers] = useLocalStorage<User[]>('burger-house-users', initialUsers);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('burger-house-notifications', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('burger-house-current-user', null);

  // API state
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useLocalStorage<string>('burger-house-last-sync', '');

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Socket connection
  useEffect(() => {
    if (isOnline && currentUser) {
      socketService.connect();
      socketService.joinRoleRoom();
    } else {
      socketService.disconnect();
    }
  }, [isOnline, currentUser]);

  // Sync data from API when online
  const syncFromAPI = useCallback(async () => {
    if (!isOnline) return;
    
    setIsLoading(true);
    try {
      // Sync products
      const productsResponse = await productsAPI.getAll();
      setProducts(productsResponse.data);
      
      // Sync recipes
      const recipesResponse = await recipesAPI.getAll();
      setRecipes(recipesResponse.data);
      
      // Sync suppliers
      const suppliersResponse = await suppliersAPI.getAll();
      setSuppliers(suppliersResponse.data);
      
      // Sync stock transactions
      const stockResponse = await stockAPI.getTransactions({ limit: 100 });
      setStockTransactions(stockResponse.data);
      
      // Sync sales
      const salesResponse = await salesAPI.getAll({ limit: 100 });
      setSaleTransactions(salesResponse.data);
      
      // Sync orders
      const ordersResponse = await ordersAPI.getActive();
      setOrders(ordersResponse.data);
      
      setLastSync(new Date().toISOString());
      toast.success('Data synced from server');
    } catch (error) {
      console.error('Sync failed:', error);
      toast.error('Failed to sync data');
    } finally {
      setIsLoading(false);
    }
  }, [isOnline, setProducts, setRecipes, setSuppliers, setStockTransactions, setSaleTransactions, setOrders, setLastSync]);

  // Auto-sync when coming online
  useEffect(() => {
    if (isOnline && !isLoading) {
      syncFromAPI();
    }
  }, [isOnline, syncFromAPI, isLoading]);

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
  }, [calculateRecipeCostPrice, setRecipes]);

  // Update recipe cost prices when products change
  useEffect(() => {
    updateRecipeCostPrices();
  }, [products, updateRecipeCostPrices]);

  // Stock operations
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

    // Sync to API if online
    if (isOnline) {
      try {
        await stockAPI.createTransaction(transaction);
        toast.success(`${transaction.type === 'in' ? 'Added' : 'Removed'} ${transaction.quantity}${transaction.unit} ${products.find(p => p.id === transaction.productId)?.name}`);
      } catch (error) {
        console.error('Failed to sync stock transaction:', error);
        toast.error('Failed to sync to server');
      }
    } else {
      const product = products.find(p => p.id === transaction.productId);
      toast.success(`${transaction.type === 'in' ? 'Added' : 'Removed'} ${transaction.quantity}${transaction.unit} ${product?.name} (offline)`);
    }
  }, [setStockTransactions, setProducts, products, isOnline]);

  // Sales operations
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

    // Sync to API if online
    if (isOnline) {
      try {
        await salesAPI.process({ items, paymentMethod });
        toast.success(`Sale completed: ${total} ETB`);
      } catch (error) {
        console.error('Failed to sync sale:', error);
        toast.error('Failed to sync to server');
      }
    } else {
      toast.success(`Sale completed: ${total} ETB (offline)`);
    }
    
    return saleTransaction;
  }, [recipes, setSaleTransactions, addStockTransaction, isOnline]);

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

  // Order management functions
  const createOrder = useCallback(async (items: { recipeId: string; quantity: number; notes?: string }[], tableNumber?: string, orderNotes?: string, currentUser?: User) => {
    const orderItems = items.map(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return {
        recipeId: item.recipeId,
        quantity: item.quantity,
        notes: item.notes,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return sum + ((recipe?.salesPrice || 0) * item.quantity);
    }, 0);

    const newOrder: Order = {
      id: Date.now().toString(),
      orderNumber: `ORD-${Date.now().toString().slice(-6)}`,
      waiterId: currentUser?.id || '',
      waiterName: currentUser?.name || '',
      tableNumber: tableNumber || '',
      items: orderItems.map(item => ({
        id: `${Date.now()}-${item.recipeId}`,
        recipeId: item.recipeId,
        quantity: item.quantity,
        unitPrice: recipes.find(r => r.id === item.recipeId)?.salesPrice || 0,
        station: recipes.find(r => r.id === item.recipeId)?.category === 'Drinks' ? 'bar' as const : 'kitchen' as const,
        status: 'pending' as OrderStatus,
        notes: item.notes,
      })),
      totalAmount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      kitchenStatus: orderItems.some(item => recipes.find(r => r.id === item.recipeId)?.category !== 'Drinks') ? 'pending' : 'completed',
      barStatus: orderItems.some(item => recipes.find(r => r.id === item.recipeId)?.category === 'Drinks') ? 'pending' : 'completed',
      notes: orderNotes || '',
    };

    // Update local storage immediately
    setOrders(prev => [...prev, newOrder]);

    // Sync to API if online
    if (isOnline) {
      try {
        const response = await ordersAPI.create({
          items: orderItems,
          tableNumber,
          orderNotes,
        });
        
        // Update with server response
        setOrders(prev => prev.map(o => o.id === newOrder.id ? response.data : o));
        toast.success(language === 'en' ? `Order ${newOrder.orderNumber} created` : `ትዕዛዝ ${newOrder.orderNumber} ተፈጠረ`);
      } catch (error) {
        console.error('Failed to sync order:', error);
        toast.error('Failed to sync to server');
      }
    } else {
      toast.success(language === 'en' ? `Order ${newOrder.orderNumber} created (offline)` : `ትዕዛዝ ${newOrder.orderNumber} ተፈጠረ (offline)`);
    }

    return newOrder;
  }, [recipes, language, setOrders, isOnline]);

  const acceptOrder = useCallback(async (orderId: string, station: 'kitchen' | 'bar') => {
    // Update local storage immediately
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

    // Sync to API if online
    if (isOnline) {
      try {
        await ordersAPI.accept(orderId);
      } catch (error) {
        console.error('Failed to sync order acceptance:', error);
      }
    }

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
  }, [setOrders, addNotification, language, isOnline]);

  const completeOrderStation = useCallback(async (orderId: string, station: 'kitchen' | 'bar') => {
    // Update local storage immediately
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

    // Sync to API if online
    if (isOnline) {
      try {
        await ordersAPI.complete(orderId);
      } catch (error) {
        console.error('Failed to sync order completion:', error);
      }
    }

    toast.success(language === 'en' ? `${station} order completed` : `${station === 'kitchen' ? 'ኩሽና' : 'ባር'} ትዕዛዝ ተጠናቋል`);
  }, [setOrders, addNotification, language, isOnline]);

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

    // Update local storage immediately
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

    // Sync to API if online
    if (isOnline) {
      try {
        await salesAPI.process({ orderId, paymentMethod });
        toast.success(language === 'en' ? `Order ${order.orderNumber} billed: ${order.totalAmount} ETB` : `ትዕዛዝ ${order.orderNumber} ተከፍሏል: ${order.totalAmount} ብር`);
      } catch (error) {
        console.error('Failed to sync sale:', error);
        toast.error('Failed to sync to server');
      }
    } else {
      toast.success(language === 'en' ? `Order ${order.orderNumber} billed: ${order.totalAmount} ETB (offline)` : `ትዕዛዝ ${order.orderNumber} ተከፍሏል: ${order.totalAmount} ብር (offline)`);
    }

    return saleTransaction;
  }, [orders, setSaleTransactions, setOrders, recipes, addStockTransaction, language, isOnline]);

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications(prev => prev.map(notification =>
      notification.id === notificationId
        ? { ...notification, read: true }
        : notification
    ));
  }, [setNotifications]);

  // Reports API integration
  const getReports = useCallback(async () => {
    if (!isOnline) {
      // Return cached data or empty reports
      return {
        today: {
          totalSales: getTodaysSalesTotal(),
          totalTransactions: getTodaysSales().length,
          profit: getTodaysProfit(),
          lowStock: getLowStockProducts(),
        }
      };
    }

    try {
      const [today, salesByProduct, salesByPayment, stockSummary, ordersSummary] = await Promise.all([
        reportsAPI.getToday(),
        reportsAPI.getSalesByProduct(),
        reportsAPI.getSalesByPayment(),
        reportsAPI.getStockSummary(),
        reportsAPI.getOrdersSummary(),
      ]);

      return {
        today: today.data,
        salesByProduct: salesByProduct.data,
        salesByPayment: salesByPayment.data,
        stockSummary: stockSummary.data,
        ordersSummary: ordersSummary.data,
      };
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      toast.error('Failed to fetch reports');
      return null;
    }
  }, [isOnline, getTodaysSalesTotal, getTodaysSales, getTodaysProfit, getLowStockProducts]);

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

    // API state
    isOnline,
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
    syncFromAPI,
    getReports,

    // Computed values
    getLowStockProducts,
    getTodaysSales,
    getTodaysSalesTotal,
    getTodaysProfit,
    calculateRecipeCostPrice,
  };
};
