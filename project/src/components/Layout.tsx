import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  TrendingUp, 
  Receipt, 
  CreditCard, 
  Users, 
  FileText,
  Globe,
  Menu,
  X,
  Bell
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/translations';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
  currentUser: import('../types').User | null;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onPageChange, currentUser }) => {
  const { language, setLanguage, notifications } = useStore();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const unreadNotifications = notifications.filter(n => 
    !n.read && (n.targetRole === currentUser?.role || n.targetRole === 'all')
  ).length;

  // Role-based navigation
  const getNavigation = () => {
    const baseNav = [
      { id: 'dashboard', name: t('dashboard', language), icon: LayoutDashboard },
    ];

    switch (currentUser?.role) {
      case 'waiter':
        return [
          ...baseNav,
          { id: 'pos', name: t('pos', language), icon: CreditCard },
          { id: 'orders', name: language === 'en' ? 'My Orders' : 'ትዕዛዞቼ', icon: Receipt },
        ];
      case 'kitchen':
        return [
          ...baseNav,
          { id: 'kitchen', name: language === 'en' ? 'Kitchen Orders' : 'የኩሽና ትዕዛዞች', icon: Receipt },
        ];
      case 'bar':
        return [
          ...baseNav,
          { id: 'bar', name: language === 'en' ? 'Bar Orders' : 'የባር ትዕዛዞች', icon: Receipt },
        ];
      case 'cashier':
        return [
          ...baseNav,
          { id: 'orders', name: language === 'en' ? 'Orders' : 'ትዕዛዞች', icon: Receipt },
          { id: 'products', name: t('products', language), icon: Package },
          { id: 'stock', name: t('stock', language), icon: TrendingUp },
          { id: 'reports', name: t('reports', language), icon: FileText },
        ];
      case 'manager':
        return [
          ...baseNav,
          { id: 'products', name: t('products', language), icon: Package },
          { id: 'stock', name: t('stock', language), icon: TrendingUp },
          { id: 'recipes', name: t('recipes', language), icon: Receipt },
          { id: 'orders', name: language === 'en' ? 'Orders' : 'ትዕዛዞች', icon: Receipt },
          { id: 'suppliers', name: t('suppliers', language), icon: Users },
          { id: 'reports', name: t('reports', language), icon: FileText },
        ];
      default:
        return baseNav;
    }
  };

  const navigation = getNavigation();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'am' : 'en');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-orange-600 to-orange-700 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6">
          <h1 className="text-white text-xl font-bold">🍔 Burger House</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="mt-8 px-4">
          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onPageChange(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-orange-800 text-white'
                      : 'text-orange-100 hover:bg-orange-600'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={toggleLanguage}
            className="w-full flex items-center justify-center px-4 py-2 bg-orange-800 text-white rounded-lg hover:bg-orange-900 transition-colors"
          >
            <Globe className="w-4 h-4 mr-2" />
            {language === 'en' ? 'አማርኛ' : 'English'}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-gray-900"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <h2 className="text-xl font-semibold text-gray-900">
            {navigation.find(item => item.id === currentPage)?.name || 'Dashboard'}
          </h2>
          
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <Bell className="w-6 h-6 text-gray-600" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </div>
            
            {/* Current User */}
            <div className="text-sm">
              <div className="font-medium text-gray-900">{currentUser?.name}</div>
              <div className="text-gray-500 capitalize">{currentUser?.role}</div>
            </div>
            
            <span className="text-sm text-gray-600">
              {new Date().toLocaleDateString(language === 'en' ? 'en-US' : 'am-ET')}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;