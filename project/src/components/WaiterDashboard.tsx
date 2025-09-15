import React from 'react';
import { 
  ShoppingCart, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  DollarSign,
  MapPin
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { format } from 'date-fns';

const WaiterDashboard: React.FC = () => {
  const { 
    orders, 
    recipes, 
    language, 
    currentUser,
    saleTransactions,
    notifications
  } = useStore();

  // Filter orders for current waiter
  const myOrders = orders.filter(order => order.waiterId === currentUser?.id);
  const todayOrders = myOrders.filter(order => 
    new Date(order.createdAt).toDateString() === new Date().toDateString()
  );

  // Filter notifications for waiter
  const myNotifications = notifications.filter(n => 
    !n.read && (n.targetRole === 'waiter' || n.targetRole === 'all')
  );

  // Calculate today's stats
  const todaysSales = saleTransactions
    .filter(sale => 
      new Date(sale.timestamp).toDateString() === new Date().toDateString() &&
      sale.waiterId === currentUser?.id
    )
    .reduce((sum, sale) => sum + sale.total, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'ready-for-billing': return 'bg-orange-100 text-orange-800';
      case 'billed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap = {
      'pending': language === 'en' ? 'Pending' : 'በመጠባበቅ ላይ',
      'accepted': language === 'en' ? 'Accepted' : 'ተቀባይነት አግኝቷል',
      'completed': language === 'en' ? 'Completed' : 'ተጠናቅቋል',
      'ready-for-billing': language === 'en' ? 'Ready for Billing' : 'ለክፍያ ዝግጁ',
      'billed': language === 'en' ? 'Billed' : 'ተከፍሏል',
    };
    return statusMap[status] || status;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              {language === 'en' ? `Welcome, ${currentUser?.name}!` : `እንኳን ደህና መጡ፣ ${currentUser?.name}!`}
            </h1>
            <p className="text-blue-100">
              {language === 'en' ? 'Waiter Dashboard' : 'የአስተናጋጅ ዳሽቦርድ'}
            </p>
          </div>
          <div className="text-6xl">👨‍💼</div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Today\'s Orders' : 'የዛሬ ትዕዛዞች'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{todayOrders.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <ShoppingCart className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Pending Orders' : 'በመጠባበቅ ላይ ያሉ ትዕዛዞች'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {myOrders.filter(o => o.status === 'pending' || o.status === 'accepted').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Ready for Billing' : 'ለክፍያ ዝግጁ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {myOrders.filter(o => o.status === 'ready-for-billing').length}
              </p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Today\'s Sales' : 'የዛሬ ሽያጭ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{todaysSales} ETB</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {myNotifications.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {language === 'en' ? 'Notifications' : 'ማሳወቂያዎች'}
          </h3>
          <div className="space-y-3">
            {myNotifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className="bg-white p-3 rounded-lg border border-blue-200">
                <h4 className="font-medium text-gray-900">{notification.title}</h4>
                <p className="text-sm text-gray-600">{notification.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {(() => {
                    const date = new Date(notification.createdAt);
                    return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'HH:mm');
                  })()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'en' ? 'My Orders Today' : 'የዛሬ ትዕዛዞቼ'}
          </h3>
        </div>
        <div className="p-6">
          {todayOrders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {language === 'en' ? 'No Orders Today' : 'ዛሬ ትዕዛዝ የለም'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' ? 'Start taking orders to see them here.' : 'ትዕዛዞችን መውሰድ ይጀምሩ።'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayOrders.map((order) => (
                <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">{order.orderNumber}</h4>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    {order.tableNumber && (
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {order.tableNumber}
                      </div>
                    )}
                    <div className="text-sm text-gray-600">
                      {(() => {
                        const date = new Date(order.createdAt);
                        return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'HH:mm');
                      })()}
                    </div>
                  </div>

                  <div className="space-y-1 mb-3">
                    {order.items.slice(0, 3).map((item, index) => {
                      const recipe = recipes.find(r => r.id === item.recipeId);
                      return (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{recipe ? (language === 'en' ? recipe.name : recipe.nameAm) : 'Unknown'}</span>
                          <span>x{item.quantity}</span>
                        </div>
                      );
                    })}
                    {order.items.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{order.items.length - 3} {language === 'en' ? 'more items' : 'ተጨማሪ እቃዎች'}
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                    <span className="font-bold text-gray-900">{order.totalAmount} ETB</span>
                    <div className="flex space-x-1">
                      <div className={`w-3 h-3 rounded-full ${
                        order.kitchenStatus === 'completed' ? 'bg-green-500' :
                        order.kitchenStatus === 'accepted' ? 'bg-blue-500' : 'bg-yellow-500'
                      }`} title={language === 'en' ? 'Kitchen' : 'ኩሽና'}></div>
                      <div className={`w-3 h-3 rounded-full ${
                        order.barStatus === 'completed' ? 'bg-green-500' :
                        order.barStatus === 'accepted' ? 'bg-blue-500' : 'bg-yellow-500'
                      }`} title={language === 'en' ? 'Bar' : 'ባር'}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WaiterDashboard;