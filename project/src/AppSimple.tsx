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
import { useStore } from './hooks/useStore';
import toast from 'react-hot-toast';

function AppSimple() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [forceRender, setForceRender] = useState(0);

  // Use the original localStorage-based store (no API calls)
  const store = useStore();

  console.log('🏠 APP RENDER - currentUser:', currentUser?.name || 'null');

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

  // Login function
  const handleLogin = (user: User, token: string) => {
    console.log('🔐 APP handleLogin called with:', user.name, user.role);
    setCurrentUser(user);
    setForceRender(prev => prev + 1);
    toast.success(`Welcome, ${user.name}!`);
    console.log('✅ APP handleLogin complete');
  };

  // Logout function
  const handleLogout = () => {
    console.log('🚪 APP handleLogout called');
    setCurrentUser(null);
    setForceRender(prev => prev + 1);
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    console.log('✅ APP handleLogout complete');
  };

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
            {/* Status indicator */}
            <div className="flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
              <div className="w-2 h-2 rounded-full mr-2 bg-green-500"></div>
              Ready
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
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

export default AppSimple;
