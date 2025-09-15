import React from 'react';
import { Clock, CheckCircle, Play, ChefHat } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Order } from '../types';
import { format } from 'date-fns';

const KitchenStation: React.FC = () => {
  const { orders, recipes, language, acceptOrder, completeOrderStation, markNotificationRead, notifications } = useStore();

  // Filter orders that have kitchen items
  const kitchenOrders = orders.filter(order => 
    order.items.some(item => item.station === 'kitchen') && 
    order.status !== 'billed'
  ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const handleAcceptOrder = (orderId: string) => {
    acceptOrder(orderId, 'kitchen');
    
    // Mark related notifications as read
    const relatedNotifications = notifications.filter(n => 
      n.orderId === orderId && n.targetRole === 'kitchen'
    );
    relatedNotifications.forEach(n => markNotificationRead(n.id));
  };

  const handleCompleteOrder = (orderId: string) => {
    completeOrderStation(orderId, 'kitchen');
  };

  const getKitchenItems = (order: Order) => {
    return order.items.filter(item => item.station === 'kitchen');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <ChefHat className="w-8 h-8 text-orange-600 mr-3" />
          <h1 className="text-2xl font-bold text-gray-900">
            {language === 'en' ? 'Kitchen Station' : 'የኩሽና ጣቢያ'}
          </h1>
        </div>
        <div className="text-sm text-gray-600">
          {kitchenOrders.length} {language === 'en' ? 'active orders' : 'ንቁ ትዕዛዞች'}
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kitchenOrders.map((order) => {
          const kitchenItems = getKitchenItems(order);
          const canAccept = order.kitchenStatus === 'pending';
          const canComplete = order.kitchenStatus === 'accepted';
          const isCompleted = order.kitchenStatus === 'completed';

          return (
            <div 
              key={order.id} 
              className={`bg-white rounded-xl shadow-sm border-2 p-6 ${getStatusColor(order.kitchenStatus)}`}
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

              {/* Kitchen Items */}
              <div className="space-y-2 mb-4">
                <h4 className="font-medium text-gray-700 text-sm">
                  {language === 'en' ? 'Kitchen Items:' : 'የኩሽና እቃዎች:'}
                </h4>
                {kitchenItems.map((item, index) => {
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
                <div className="mb-4 p-2 bg-yellow-50 rounded border border-yellow-200">
                  <p className="text-sm text-yellow-800">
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

      {kitchenOrders.length === 0 && (
        <div className="text-center py-12">
          <ChefHat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {language === 'en' ? 'No Kitchen Orders' : 'የኩሽና ትዕዛዝ የለም'}
          </h3>
          <p className="text-gray-600">
            {language === 'en' ? 'All caught up! New orders will appear here.' : 'ሁሉም ተጠናቅቋል! አዲስ ትዕዛዞች እዚህ ይታያሉ።'}
          </p>
        </div>
      )}
    </div>
  );
};

export default KitchenStation;