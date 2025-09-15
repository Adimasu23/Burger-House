import React, { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { User } from './types';
import { initialUsers } from './data/initialData';
import UserLogin from './components/UserLogin';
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
import toast from 'react-hot-toast';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [forceRender, setForceRender] = useState(0);

  console.log('🏠 APP RENDER - currentUser:', currentUser?.name || 'null');
  console.log('🏠 APP RENDER - forceRender:', forceRender);

  // Login function
  const handleLogin = (user: User) => {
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
        <UserLogin users={initialUsers} onLogin={handleLogin} />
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
          <div></div>
          {/* Minimal install prompt for compatible browsers */}
          <button
            onClick={() => {
              // Trigger native A2HS prompt if available via beforeinstallprompt
              // This is a no-op placeholder; many browsers show the prompt automatically.
              alert('To install, use your browser\'s "Add to Home screen" option.');
            }}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm mr-2"
          >
            Install App
          </button>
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

export default App;