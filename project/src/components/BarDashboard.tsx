import React from 'react';
import { 
  Coffee, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Play
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { format } from 'date-fns';

const BarDashboard: React.FC = () => {
  const { 
    orders, 
    recipes, 
    language, 
    currentUser,
    notifications,
    acceptOrder,
    completeOrderStation,
    markNotificationRead
  } = useStore();

  // Filter orders that have bar items
  const barOrders = orders.filter(order => 
    order.items.some(item => item.station === 'bar') && 
    order.status !== 'billed'
  );

  const pendingOrders = barOrders.filter(order => order.barStatus === 'pending');
  const acceptedOrders = barOrders.filter(order => order.barStatus === 'accepted');
  const completedToday = orders.filter(order => 
    new Date(order.createdAt).toDateString() === new Date().toDateString() &&
    order.barStatus === 'completed'
  ).length;

  // Filter notifications for bar
  const barNotifications = notifications.filter(n => 
    !n.read && (n.targetRole === 'bar' || n.targetRole === 'all')
  );

  const handleAcceptOrder = (orderId: string) => {
    acceptOrder(orderId, 'bar');
    
    // Mark related notifications as read
    const relatedNotifications = notifications.filter(n => 
      n.orderId === orderId && n.targetRole === 'bar'
    );
    relatedNotifications.forEach(n => markNotificationRead(n.id));
  };

  const handleCompleteOrder = (orderId: string) => {
    completeOrderStation(orderId, 'bar');
  };

  const getBarItems = (order: import('../types').Order) => {
    return order.items.filter((item) => item.station === 'bar');
  };

  const getStatusColor = (status: import('../types').OrderStatus) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              {language === 'en' ? `Welcome, ${currentUser?.name}!` : `እንኳን ደህና መጡ፣ ${currentUser?.name}!`}
            </h1>
            <p className="text-purple-100">
              {language === 'en' ? 'Bar Dashboard' : 'የባር ዳሽቦርድ'}
            </p>
          </div>
          <div className="text-6xl">🍹</div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Pending Orders' : 'በመጠባበቅ ላይ ያሉ ትዕዛዞች'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{pendingOrders.length}</p>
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
                {language === 'en' ? 'In Progress' : 'በሂደት ላይ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{acceptedOrders.length}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Play className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Completed Today' : 'ዛሬ የተጠናቀቁ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{completedToday}</p>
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
                {language === 'en' ? 'Total Active' : 'ጠቅላላ ንቁ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{barOrders.length}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {barNotifications.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-purple-800 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {language === 'en' ? 'New Orders' : 'አዲስ ትዕዛዞች'}
          </h3>
          <div className="space-y-3">
            {barNotifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className="bg-white p-3 rounded-lg border border-purple-200">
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

      {/* Active Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'en' ? 'Bar Orders' : 'የባር ትዕዛዞች'}
          </h3>
        </div>
        <div className="p-6">
          {barOrders.length === 0 ? (
            <div className="text-center py-8">
              <Coffee className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {language === 'en' ? 'No Bar Orders' : 'የባር ትዕዛዝ የለም'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' ? 'All caught up! New orders will appear here.' : 'ሁሉም ተጠናቅቋል! አዲስ ትዕዛዞች እዚህ ይታያሉ።'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {barOrders.map((order) => {
                const barItems = getBarItems(order);
                const canAccept = order.barStatus === 'pending';
                const canComplete = order.barStatus === 'accepted';
                const isCompleted = order.barStatus === 'completed';

                return (
                  <div 
                    key={order.id} 
                    className={`bg-white rounded-xl shadow-sm border-2 p-6 ${getStatusColor(order.barStatus)}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{order.orderNumber}</h3>
                        <p className="text-sm text-gray-600">
                          {order.tableNumber || (language === 'en' ? 'No table' : 'ጠረጴዛ የለም')}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600">
                          {(() => {
                            const date = new Date(order.createdAt);
                            return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'HH:mm');
                          })()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {order.waiterName}
                        </div>
                      </div>
                    </div>

                    {/* Bar Items */}
                    <div className="space-y-2 mb-4">
                      <h4 className="font-medium text-gray-700 text-sm">
                        {language === 'en' ? 'Bar Items:' : 'የባር እቃዎች:'}
                      </h4>
                      {barItems.map((item, index) => {
                        const recipe = recipes.find(r => r.id === item.recipeId);
                        return (
                          <div key={index} className="flex justify-between items-center p-2 bg-white bg-opacity-50 rounded">
                            <span className="font-medium">
                              {recipe ? (language === 'en' ? recipe.name : recipe.nameAm) : 'Unknown'}
                            </span>
                            <span className="text-lg font-bold">x{item.quantity}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Order Notes */}
                    {order.notes && (
                      <div className="mb-4 p-2 bg-blue-50 rounded border border-blue-200">
                        <p className="text-sm text-blue-800">
                          <strong>{language === 'en' ? 'Notes:' : 'ማስታወሻ:'}</strong> {order.notes}
                        </p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      {canAccept && (
                        <button
                          onClick={() => handleAcceptOrder(order.id)}
                          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          {language === 'en' ? 'Accept Order' : 'ትዕዛዝ ተቀበል'}
                        </button>
                      )}

                      {canComplete && (
                        <button
                          onClick={() => handleCompleteOrder(order.id)}
                          className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          {language === 'en' ? 'Mark Complete' : 'እንደ ተጠናቀቀ ምልክት አድርግ'}
                        </button>
                      )}

                      {isCompleted && (
                        <div className="w-full flex items-center justify-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          {language === 'en' ? 'Completed' : 'ተጠናቅቋል'}
                        </div>
                      )}
                    </div>

                    {/* Timer */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        {language === 'en' ? 'Ordered' : 'ተዘዝቷል'}: {(() => {
                          const date = new Date(order.createdAt);
                          return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'HH:mm');
                        })()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarDashboard;