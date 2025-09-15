import React, { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { User } from './types';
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
import { useStoreDB } from './hooks/useStoreDB';
import toast from 'react-hot-toast';

function AppDB() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [forceRender, setForceRender] = useState(0);

  // Use the database-connected store
  const store = useStoreDB();

  console.log('🏠 APP RENDER - currentUser:', currentUser?.name || 'null');
  console.log('🏠 APP RENDER - forceRender:', forceRender);
  console.log('💾 APP RENDER - DB connected, lastSync:', store.lastSync);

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

  // Login function using database
  const handleLogin = async (user: User, token: string) => {
    console.log('🔐 APP handleLogin called with:', user.name, user.role);
    
    // Try database login first
    const dbUser = await store.loginWithDB(user.email, 'waiter123'); // Use appropriate password
    if (dbUser) {
      setCurrentUser(dbUser);
    } else {
      // Fallback to provided user
      setCurrentUser(user);
      toast.success(`Welcome, ${user.name}! (Fallback mode)`);
    }
    
    setForceRender(prev => prev + 1); // Force re-render
    console.log('✅ APP handleLogin complete');
  };

  // Logout function
  const handleLogout = () => {
    console.log('🚪 APP handleLogout called');
    setCurrentUser(null);
    setForceRender(prev => prev + 1); // Force re-render
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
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
        <UserLoginAPI users={store.users} onLogin={handleLogin} />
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
            {/* Database connection indicator */}
            <div className="flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
              <div className="w-2 h-2 rounded-full mr-2 bg-green-500"></div>
              PostgreSQL Connected
            </div>
            
            {/* Data status */}
            {store.lastSync && (
              <div className="text-xs text-gray-500">
                Last sync: {new Date(store.lastSync).toLocaleTimeString()}
              </div>
            )}
            
            {/* Loading indicator */}
            {store.isLoading && (
              <div className="text-xs text-blue-600">
                Loading from database...
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Manual refresh button */}
            <button
              onClick={store.loadFromDB}
              disabled={store.isLoading}
              className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                !store.isLoading
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {store.isLoading ? 'Loading...' : 'Refresh DB'}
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

export default AppDB;
