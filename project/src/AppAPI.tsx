import React, { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { User } from './types';
import { initialUsers } from './data/initialData';
import UserLoginAPI from './components/UserLoginAPI';
import WaiterDashboard from './components/WaiterDashboard';
import KitchenDashboard from './components/KitchenDashboard';
import BarDashboard from './components/BarDashboard';
import CashierDashboard from './components/CashierDashboard';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import RecipeManagement from './components/RecipeManagement';
import POSSystem from './components/POSSystem';
import OrderManagement from './components/OrderManagement';
import KitchenStation from './components/KitchenStation';
import BarStation from './components/BarStation';
import StockManagement from './components/StockManagement';
import SupplierManagement from './components/SupplierManagement';
import Reports from './components/Reports';
import { useStoreAPI } from './hooks/useStoreAPI';
import { socketService } from './services/socket';
import toast from 'react-hot-toast';

function AppAPI() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [forceRender, setForceRender] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Use the API-integrated store
  const store = useStoreAPI();

  console.log('🏠 APP RENDER - currentUser:', currentUser?.name || 'null');
  console.log('🏠 APP RENDER - forceRender:', forceRender);
  console.log('🌐 APP RENDER - isOnline:', isOnline);

  // Online/offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online! Syncing data...');
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.error('You are offline. Changes will sync when back online.');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check for existing login on app start
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setCurrentUser(user);
        console.log('🔄 Restored user from localStorage:', user.name);
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!currentUser) return;

    const handleNewOrder = (order: any) => {
      console.log('📦 New order received:', order);
      toast.success(`New order: ${order.orderNumber}`);
    };

    const handleOrderAccepted = (order: any) => {
      console.log('✅ Order accepted:', order);
      toast.success(`Order ${order.orderNumber} accepted`);
    };

    const handleOrderCompleted = (order: any) => {
      console.log('🎉 Order completed:', order);
      toast.success(`Order ${order.orderNumber} completed`);
    };

    const handleOrderReady = (order: any) => {
      console.log('🚀 Order ready:', order);
      toast.success(`Order ${order.orderNumber} ready for billing`);
    };

    const handleOrderBilled = (order: any) => {
      console.log('💰 Order billed:', order);
      toast.success(`Order ${order.orderNumber} billed`);
    };

    const handleStockUpdate = (product: any) => {
      console.log('📦 Stock updated:', product);
      toast.info(`Stock updated: ${product.name}`);
    };

    const handleLowStock = (products: any[]) => {
      console.log('⚠️ Low stock alert:', products);
      toast.error(`${products.length} products are low in stock`);
    };

    const handleNotification = (notification: any) => {
      console.log('🔔 Notification received:', notification);
      toast.info(notification.message);
    };

    // Set up socket listeners
    socketService.onNewOrder(handleNewOrder);
    socketService.onOrderAccepted(handleOrderAccepted);
    socketService.onOrderCompleted(handleOrderCompleted);
    socketService.onOrderReady(handleOrderReady);
    socketService.onOrderBilled(handleOrderBilled);
    socketService.onStockUpdate(handleStockUpdate);
    socketService.onLowStock(handleLowStock);
    socketService.onNotification(handleNotification);

    return () => {
      // Clean up listeners
      socketService.off('order:new', handleNewOrder);
      socketService.off('order:accepted', handleOrderAccepted);
      socketService.off('order:completed', handleOrderCompleted);
      socketService.off('order:ready', handleOrderReady);
      socketService.off('order:billed', handleOrderBilled);
      socketService.off('stock:update', handleStockUpdate);
      socketService.off('stock:low', handleLowStock);
      socketService.off('notification', handleNotification);
    };
  }, [currentUser]);

  // Login function
  const handleLogin = (user: User, token: string) => {
    console.log('🔐 APP handleLogin called with:', user.name, user.role);
    setCurrentUser(user);
    setForceRender(prev => prev + 1); // Force re-render
    toast.success(`Welcome, ${user.name}!`);
    console.log('✅ APP handleLogin complete');
  };

  // Logout function
  const handleLogout = () => {
    console.log('🚪 APP handleLogout called');
    setCurrentUser(null);
    setForceRender(prev => prev + 1); // Force re-render
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    socketService.disconnect();
    console.log('✅ APP handleLogout complete');
  };

  // Monitor currentUser changes
  useEffect(() => {
    console.log('🔄 APP useEffect - currentUser changed:', currentUser?.name || 'null');
    if (currentUser) {
      console.log('✅ User is logged in:', currentUser.name, 'Role:', currentUser.role);
    } else {
      console.log('❌ No user logged in');
    }
  }, [currentUser]);

  // Show login screen if no user is logged in
  if (!currentUser) {
    console.log('🔐 SHOWING LOGIN SCREEN - No current user');
    return (
      <div>
        <UserLoginAPI users={initialUsers} onLogin={handleLogin} />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#333',
              color: '#fff',
            },
          }}
        />
      </div>
    );
  }

  console.log('🏠 SHOWING MAIN APP for user:', currentUser.name, 'role:', currentUser.role);

  const renderCurrentPage = () => {
    console.log('📄 RENDERING PAGE:', currentPage, 'for role:', currentUser.role);
    
    // Role-based dashboard rendering
    switch (currentPage) {
      case 'dashboard':
        switch (currentUser.role) {
          case 'waiter':
            console.log('👨‍💼 Rendering WaiterDashboard');
            return <WaiterDashboard />;
          case 'kitchen':
            console.log('👨‍🍳 Rendering KitchenDashboard');
            return <KitchenDashboard />;
          case 'bar':
            console.log('🍹 Rendering BarDashboard');
            return <BarDashboard />;
          case 'cashier':
            console.log('💰 Rendering CashierDashboard');
            return <CashierDashboard />;
          case 'manager':
            console.log('👔 Rendering Manager Dashboard');
            return <Dashboard />;
          default:
            console.log('📊 Rendering Default Dashboard');
            return <Dashboard />;
        }
      case 'products':
        return <ProductManagement />;
      case 'stock':
        return <StockManagement />;
      case 'recipes':
        return <RecipeManagement />;
      case 'pos':
        return <POSSystem />;
      case 'orders':
        return <OrderManagement />;
      case 'kitchen':
        return <KitchenStation />;
      case 'bar':
        return <BarStation />;
      case 'suppliers':
        return <SupplierManagement />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div>
      <Layout currentPage={currentPage} onPageChange={setCurrentPage} currentUser={currentUser}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            {/* Online/Offline indicator */}
            <div className={`flex items-center px-3 py-1 rounded-full text-sm ${
              isOnline 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${
                isOnline ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
              {isOnline ? 'Online' : 'Offline'}
            </div>
            
            {/* Sync status */}
            {store.lastSync && (
              <div className="text-xs text-gray-500">
                Last sync: {new Date(store.lastSync).toLocaleTimeString()}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Manual sync button */}
            <button
              onClick={store.syncFromAPI}
              disabled={!isOnline || store.isLoading}
              className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                isOnline && !store.isLoading
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {store.isLoading ? 'Syncing...' : 'Sync'}
            </button>
            
            {/* Install prompt */}
            <button
              onClick={() => {
                alert('To install, use your browser\'s "Add to Home screen" option.');
              }}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
            >
              Install App
            </button>
            
            {/* Logout button */}
            <button
              onClick={() => {
                console.log('🚪 LOGOUT CLICKED');
                handleLogout();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>
        {renderCurrentPage()}
      </Layout>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
        }}
      />
    </div>
  );
}

export default AppAPI;
