import React, { useState } from 'react';
import { DollarSign, Eye, User, MapPin } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Order, OrderStatus } from '../types';
import { t } from '../utils/translations';
import { format } from 'date-fns';

const OrderManagement: React.FC = () => {
  const { orders, recipes, language, currentUser, finalizeOrder } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');

  const filteredOrders = orders.filter(order => {
    if (filterStatus === 'all') return true;
    return order.status === filterStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'ready-for-billing': return 'bg-orange-100 text-orange-800';
      case 'billed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: OrderStatus) => {
    const statusMap = {
      'pending': language === 'en' ? 'Pending' : 'በመጠባበቅ ላይ',
      'accepted': language === 'en' ? 'Accepted' : 'ተቀባይነት አግኝቷል',
      'in-progress': language === 'en' ? 'In Progress' : 'በሂደት ላይ',
      'completed': language === 'en' ? 'Completed' : 'ተጠናቅቋል',
      'ready-for-billing': language === 'en' ? 'Ready for Billing' : 'ለክፍያ ዝግጁ',
      'billed': language === 'en' ? 'Billed' : 'ተከፍሏል',
    };
    return statusMap[status] || status;
  };

  const handleFinalizeBill = (paymentMethod: 'cash' | 'card') => {
    if (selectedOrder) {
      finalizeOrder(selectedOrder.id, paymentMethod);
      setShowBillModal(false);
      setSelectedOrder(null);
    }
  };

  const canFinalizeBill = (order: Order) => {
    return order.status === 'ready-for-billing' && 
           (currentUser?.role === 'cashier' || currentUser?.role === 'manager');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {language === 'en' ? 'Order Management' : 'የትዕዛዝ አስተዳደር'}
        </h1>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as OrderStatus | 'all')}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        >
          <option value="all">{language === 'en' ? 'All Orders' : 'ሁሉም ትዕዛዞች'}</option>
          <option value="pending">{language === 'en' ? 'Pending' : 'በመጠባበቅ ላይ'}</option>
          <option value="accepted">{language === 'en' ? 'Accepted' : 'ተቀባይነት አግኝቷል'}</option>
          <option value="completed">{language === 'en' ? 'Completed' : 'ተጠናቅቋል'}</option>
          <option value="ready-for-billing">{language === 'en' ? 'Ready for Billing' : 'ለክፍያ ዝግጁ'}</option>
          <option value="billed">{language === 'en' ? 'Billed' : 'ተከፍሏል'}</option>
        </select>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{order.orderNumber}</h3>
                <p className="text-sm text-gray-600">
                  {(() => {
                    if (!order.createdAt) return 'N/A';
                    const date = new Date(order.createdAt);
                    return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'MMM dd, HH:mm');
                  })()}
                </p>
              </div>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {getStatusText(order.status)}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                {order.waiterName}
              </div>
              {order.tableNumber && (
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {order.tableNumber}
                </div>
              )}
            </div>

            <div className="space-y-1 mb-4">
              {order.items.map((item, index) => {
                const recipe = recipes.find(r => r.id === item.recipeId);
                return (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{recipe ? (language === 'en' ? recipe.name : recipe.nameAm) : 'Unknown'}</span>
                    <span>x{item.quantity}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-lg font-bold text-gray-900">
                {order.totalAmount} ETB
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {canFinalizeBill(order) && (
                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowBillModal(true);
                    }}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                  >
                    {language === 'en' ? 'Finalize Bill' : 'ክፍያ አጠናቅቅ'}
                  </button>
                )}
              </div>
            </div>

            {/* Station Status */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className={`p-2 rounded-lg text-center text-xs ${
                order.kitchenStatus === 'completed' ? 'bg-green-100 text-green-800' :
                order.kitchenStatus === 'accepted' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {language === 'en' ? 'Kitchen' : 'ኩሽና'}: {getStatusText(order.kitchenStatus)}
              </div>
              <div className={`p-2 rounded-lg text-center text-xs ${
                order.barStatus === 'completed' ? 'bg-green-100 text-green-800' :
                order.barStatus === 'accepted' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {language === 'en' ? 'Bar' : 'ባር'}: {getStatusText(order.barStatus)}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && !showBillModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  {language === 'en' ? 'Order Details' : 'የትዕዛዝ ዝርዝር'}
                </h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {language === 'en' ? 'Order Number' : 'የትዕዛዝ ቁጥር'}
                    </label>
                    <p className="text-lg font-semibold">{selectedOrder.orderNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {language === 'en' ? 'Status' : 'ሁኔታ'}
                    </label>
                    <span className={`inline-block px-2 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedOrder.status)}`}>
                      {getStatusText(selectedOrder.status)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {language === 'en' ? 'Waiter' : 'አስተናጋጅ'}
                    </label>
                    <p>{selectedOrder.waiterName}</p>
                  </div>
                  {selectedOrder.tableNumber && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        {language === 'en' ? 'Table' : 'ጠረጴዛ'}
                      </label>
                      <p>{selectedOrder.tableNumber}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {language === 'en' ? 'Items' : 'እቃዎች'}
                  </label>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, index) => {
                      const recipe = recipes.find(r => r.id === item.recipeId);
                      return (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="font-medium">
                              {recipe ? (language === 'en' ? recipe.name : recipe.nameAm) : 'Unknown'}
                            </span>
                            <span className="text-sm text-gray-600 ml-2">
                              ({item.station === 'kitchen' ? (language === 'en' ? 'Kitchen' : 'ኩሽና') : (language === 'en' ? 'Bar' : 'ባር')})
                            </span>
                          </div>
                          <div className="text-right">
                            <div>x{item.quantity}</div>
                            <div className="text-sm text-gray-600">{item.unitPrice} ETB each</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {language === 'en' ? 'Notes' : 'ማስታወሻ'}
                    </label>
                    <p className="text-gray-600">{selectedOrder.notes}</p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-xl font-bold">
                    <span>{t('total', language)}:</span>
                    <span>{selectedOrder.totalAmount} ETB</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bill Finalization Modal */}
      {showBillModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'en' ? 'Finalize Bill' : 'ክፍያ አጠናቅቅ'}
              </h3>
              
              <div className="mb-4">
                <p className="text-gray-600 mb-2">
                  {language === 'en' ? 'Order:' : 'ትዕዛዝ:'} {selectedOrder.orderNumber}
                </p>
                <p className="text-xl font-bold">
                  {language === 'en' ? 'Total:' : 'ጠቅላላ:'} {selectedOrder.totalAmount} ETB
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => handleFinalizeBill('cash')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <DollarSign className="w-5 h-5 mr-2" />
                  {t('cash', language)}
                </button>
                
                <button
                  onClick={() => handleFinalizeBill('card')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <DollarSign className="w-5 h-5 mr-2" />
                  {t('card', language)}
                </button>
                
                <button
                  onClick={() => setShowBillModal(false)}
                  className="w-full px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {t('cancel', language)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;