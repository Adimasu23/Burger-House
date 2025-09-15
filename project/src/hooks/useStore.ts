import React from 'react';
import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
  Product, Recipe, Supplier, StockTransaction, SaleTransaction, PurchaseOrder, Language,
  Order, User, Notification, OrderStatus
} from '../types';
import { initialProducts, initialRecipes, initialSuppliers, initialUsers, initialOrders } from '../data/initialData';
import toast from 'react-hot-toast';

export const useStore = () => {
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
  React.useEffect(() => {
    updateRecipeCostPrices();
  }, [products, updateRecipeCostPrices]);

  // Stock operations
  const addStockTransaction = useCallback((transaction: Omit<StockTransaction, 'id' | 'timestamp'>) => {
    const newTransaction: StockTransaction = {
      ...transaction,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };

    setStockTransactions(prev => [...prev, newTransaction]);

    // Update product stock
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

    const product = products.find(p => p.id === transaction.productId);
    toast.success(`${transaction.type === 'in' ? 'Added' : 'Removed'} ${transaction.quantity}${transaction.unit} ${product?.name}`);
  }, [setStockTransactions, setProducts, products]);

  // Sales operations
  const processSale = useCallback((items: { recipeId: string; quantity: number }[], paymentMethod: 'cash' | 'card') => {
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

    toast.success(`Sale completed: ${total} ETB`);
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

  // Order management functions
  const createOrder = useCallback((items: { recipeId: string; quantity: number }[], tableNumber?: string, orderNotes?: string, currentUser?: User) => {
    const orderItems = items.map(item => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return {
        id: `${Date.now()}-${item.recipeId}`,
        recipeId: item.recipeId,
        quantity: item.quantity,
        unitPrice: recipe?.salesPrice || 0,
        station: recipe?.category === 'Drinks' ? 'bar' as const : 'kitchen' as const,
        status: 'pending' as OrderStatus,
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

    setOrders(prev => [...prev, newOrder]);

    // Create notifications for kitchen and bar
    const kitchenItems = orderItems.filter(item => item.station === 'kitchen');
    const barItems = orderItems.filter(item => item.station === 'bar');

    if (kitchenItems.length > 0) {
      addNotification({
        type: 'new-order',
        title: language === 'en' ? 'New Kitchen Order' : 'አዲስ የኩሽና ትዕዛዝ',
        message: language === 'en' 
          ? `Order ${newOrder.orderNumber} - ${kitchenItems.length} items`
          : `ትዕዛዝ ${newOrder.orderNumber} - ${kitchenItems.length} እቃዎች`,
        targetRole: 'kitchen',
        orderId: newOrder.id,
      });
    }

    if (barItems.length > 0) {
      addNotification({
        type: 'new-order',
        title: language === 'en' ? 'New Bar Order' : 'አዲስ የባር ትዕዛዝ',
        message: language === 'en' 
          ? `Order ${newOrder.orderNumber} - ${barItems.length} items`
          : `ትዕዛዝ ${newOrder.orderNumber} - ${barItems.length} እቃዎች`,
        targetRole: 'bar',
        orderId: newOrder.id,
      });
    }

    toast.success(language === 'en' ? `Order ${newOrder.orderNumber} created` : `ትዕዛዝ ${newOrder.orderNumber} ተፈጠረ`);
    return newOrder;
  }, [recipes, language, setOrders, addNotification]);

  const acceptOrder = useCallback((orderId: string, station: 'kitchen' | 'bar') => {
    setOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const updatedOrder = {
          ...order,
          [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: 'accepted' as OrderStatus,
        };
        
        // Update overall status if needed
        if (updatedOrder.kitchenStatus === 'accepted' && updatedOrder.barStatus === 'accepted') {
          updatedOrder.status = 'accepted';
        }
        
        return updatedOrder;
      }
      return order;
    }));

    // Notify waiter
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
        
        // Check if order is ready for billing
        if (updatedOrder.kitchenStatus === 'completed' && updatedOrder.barStatus === 'completed') {
          updatedOrder.status = 'ready-for-billing';
          
          // Notify cashier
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

  const finalizeOrder = useCallback((orderId: string, paymentMethod: 'cash' | 'card') => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Create sale transaction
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

    // Update order status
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

    toast.success(language === 'en' ? `Order ${order.orderNumber} billed: ${order.totalAmount} ETB` : `ትዕዛዝ ${order.orderNumber} ተከፍሏል: ${order.totalAmount} ብር`);
    return saleTransaction;
  }, [orders, setSaleTransactions, setOrders, recipes, addStockTransaction, language]);

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications(prev => prev.map(notification =>
      notification.id === notificationId
        ? { ...notification, read: true }
        : notification
    ));
  }, [setNotifications]);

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

    // Computed values
    getLowStockProducts,
    getTodaysSales,
    getTodaysSalesTotal,
    getTodaysProfit,
    calculateRecipeCostPrice,
  };
};