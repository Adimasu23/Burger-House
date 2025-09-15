import React from 'react';
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  TrendingUp,
  CreditCard,
  Banknote
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { format } from 'date-fns';

const CashierDashboard: React.FC = () => {
  const { 
    orders, 
    recipes, 
    language, 
    currentUser,
    saleTransactions,
    finalizeOrder
  } = useStore();

  // Filter orders ready for billing
  const readyOrders = orders.filter(order => order.status === 'ready-for-billing');
  const billedToday = orders.filter(order => 
    new Date(order.createdAt).toDateString() === new Date().toDateString() &&
    order.status === 'billed'
  );

  // Calculate today's stats
  const todaysSales = saleTransactions
    .filter(sale => 
      new Date(sale.timestamp).toDateString() === new Date().toDateString()
    )
    .reduce((sum, sale) => sum + sale.total, 0);

  const cashSales = saleTransactions
    .filter(sale => 
      new Date(sale.timestamp).toDateString() === new Date().toDateString() &&
      sale.paymentMethod === 'cash'
    )
    .reduce((sum, sale) => sum + sale.total, 0);

  const cardSales = saleTransactions
    .filter(sale => 
      new Date(sale.timestamp).toDateString() === new Date().toDateString() &&
      sale.paymentMethod === 'card'
    )
    .reduce((sum, sale) => sum + sale.total, 0);

  const handleFinalizeBill = (orderId: string, paymentMethod: 'cash' | 'card') => {
    finalizeOrder(orderId, paymentMethod);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              {language === 'en' ? `Welcome, ${currentUser?.name}!` : `እንኳን ደህና መጡ፣ ${currentUser?.name}!`}
            </h1>
            <p className="text-green-100">
              {language === 'en' ? 'Cashier Dashboard' : 'የገንዘብ ያዥ ዳሽቦርድ'}
            </p>
          </div>
          <div className="text-6xl">💰</div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Ready for Billing' : 'ለክፍያ ዝግጁ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{readyOrders.length}</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Billed Today' : 'ዛሬ የተከፈሉ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">{billedToday.length}</p>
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
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {language === 'en' ? 'Average Order' : 'አማካይ ትዕዛዝ'}
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {billedToday.length > 0 ? Math.round(todaysSales / billedToday.length) : 0} ETB
              </p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {language === 'en' ? 'Cash Sales Today' : 'የዛሬ ጥሬ ገንዘብ ሽያጭ'}
            </h3>
            <Banknote className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-green-600">{cashSales} ETB</p>
          <p className="text-sm text-gray-600 mt-2">
            {saleTransactions.filter(s => 
              new Date(s.timestamp).toDateString() === new Date().toDateString() &&
              s.paymentMethod === 'cash'
            ).length} {language === 'en' ? 'transactions' : 'ግብይቶች'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {language === 'en' ? 'Card Sales Today' : 'የዛሬ ካርድ ሽያጭ'}
            </h3>
            <CreditCard className="w-6 h-6 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-blue-600">{cardSales} ETB</p>
          <p className="text-sm text-gray-600 mt-2">
            {saleTransactions.filter(s => 
              new Date(s.timestamp).toDateString() === new Date().toDateString() &&
              s.paymentMethod === 'card'
            ).length} {language === 'en' ? 'transactions' : 'ግብይቶች'}
          </p>
        </div>
      </div>

      {/* Ready Orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'en' ? 'Orders Ready for Billing' : 'ለክፍያ ዝግጁ የሆኑ ትዕዛዞች'}
          </h3>
        </div>
        <div className="p-6">
          {readyOrders.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {language === 'en' ? 'No Orders Ready' : 'ዝግጁ የሆነ ትዕዛዝ የለም'}
              </h3>
              <p className="text-gray-600">
                {language === 'en' ? 'Orders will appear here when ready for billing.' : 'ትዕዛዞች ለክፍያ ዝግጁ ሲሆኑ እዚህ ይታያሉ።'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {readyOrders.map((order) => (
                <div key={order.id} className="border-2 border-green-200 rounded-xl p-6 bg-green-50">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{order.orderNumber}</h4>
                      <p className="text-sm text-gray-600">
                        {order.tableNumber || (language === 'en' ? 'No table' : 'ጠረጴዛ የለም')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">
                        {format(new Date(order.createdAt), 'HH:mm')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {order.waiterName}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 mb-4">
                    {order.items.map((item, index) => {
                      const recipe = recipes.find(r => r.id === item.recipeId);
                      return (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{recipe ? (language === 'en' ? recipe.name : recipe.nameAm) : 'Unknown'}</span>
                          {(() => {
                            const date = new Date(order.createdAt);
                            return isNaN(date.getTime()) ? 'N/A' : format(date, 'HH:mm');
                          })()}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center mb-4 pt-4 border-t border-green-200">
                    <span className="text-xl font-bold text-gray-900">{order.totalAmount} ETB</span>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => handleFinalizeBill(order.id, 'cash')}
                      className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Banknote className="w-4 h-4 mr-2" />
                      {language === 'en' ? 'Cash Payment' : 'ጥሬ ገንዘብ ክፍያ'}
                    </button>
                    
                    <button
                      onClick={() => handleFinalizeBill(order.id, 'card')}
                      className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      {language === 'en' ? 'Card Payment' : 'ካርድ ክፍያ'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'en' ? 'Recent Transactions' : 'የቅርብ ጊዜ ግብይቶች'}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'en' ? 'Time' : 'ሰዓት'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'en' ? 'Order' : 'ትዕዛዝ'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'en' ? 'Amount' : 'መጠን'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {language === 'en' ? 'Payment' : 'ክፍያ'}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {saleTransactions
                .filter(sale => 
                  new Date(sale.timestamp).toDateString() === new Date().toDateString()
                )
                .slice(0, 10)
                .map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(() => {
                      const date = new Date(transaction.timestamp);
                      return date.toString() === 'Invalid Date' ? 'N/A' : format(date, 'HH:mm');
                    })()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.orderNumber || `#${transaction.id.slice(-6)}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {transaction.total} ETB
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      transaction.paymentMethod === 'cash' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {transaction.paymentMethod === 'cash' ? 
                        (language === 'en' ? 'Cash' : 'ጥሬ ገንዘብ') : 
                        (language === 'en' ? 'Card' : 'ካርድ')
                      }
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CashierDashboard;