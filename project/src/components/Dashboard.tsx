import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  AlertTriangle,
  ShoppingCart 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/translations';

const Dashboard: React.FC = () => {
  const { 
    products, 
    language, 
    getLowStockProducts, 
    getTodaysSalesTotal, 
    getTodaysProfit,
    saleTransactions,
    recipes
  } = useStore();

  const lowStockProducts = getLowStockProducts();
  const todaysSales = getTodaysSalesTotal();
  const todaysProfit = getTodaysProfit();

  // Sales data for the last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date;
  }).reverse();

  const salesData = last7Days.map(date => {
    const dateStr = date.toDateString();
    const daysSales = saleTransactions
      .filter(sale => new Date(sale.timestamp).toDateString() === dateStr)
      .reduce((total, sale) => total + sale.total, 0);
    
    return {
      date: date.toLocaleDateString(language === 'en' ? 'en-US' : 'am-ET', { weekday: 'short' }),
      sales: daysSales,
    };
  });

  // Top selling items
  const itemSales = saleTransactions.flatMap(sale => 
    sale.items.map(item => ({
      recipeId: item.recipeId,
      quantity: item.quantity,
      revenue: item.unitPrice * item.quantity
    }))
  );

  const topItems = recipes
    .map(recipe => ({
      name: language === 'en' ? recipe.name : recipe.nameAm,
      sales: itemSales
        .filter(item => item.recipeId === recipe.id)
        .reduce((sum, item) => sum + item.quantity, 0),
      revenue: itemSales
        .filter(item => item.recipeId === recipe.id)
        .reduce((sum, item) => sum + item.revenue, 0)
    }))
    .filter(item => item.sales > 0)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5'];

  const stats = [
    {
      name: t('totalSales', language),
      value: `${todaysSales.toLocaleString()} ETB`,
      change: '+12%',
      changeType: 'positive' as const,
      icon: DollarSign,
    },
    {
      name: t('totalProfit', language),
      value: `${todaysProfit.toLocaleString()} ETB`,
      change: '+8%',
      changeType: 'positive' as const,
      icon: TrendingUp,
    },
    {
      name: t('currentStock', language),
      value: products.length.toString(),
      change: `${lowStockProducts.length} ${language === 'en' ? 'low' : 'ዝቅተኛ'}`,
      changeType: lowStockProducts.length > 0 ? 'negative' : 'neutral' as const,
      icon: Package,
    },
    {
      name: 'Orders Today',
      value: saleTransactions.filter(sale => 
        new Date(sale.timestamp).toDateString() === new Date().toDateString()
      ).length.toString(),
      change: '+5%',
      changeType: 'positive' as const,
      icon: ShoppingCart,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full ${
                  stat.changeType === 'positive' ? 'bg-green-100 text-green-600' :
                  stat.changeType === 'negative' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                {stat.changeType === 'positive' ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : stat.changeType === 'negative' ? (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                ) : null}
                <span className={`text-sm ${
                  stat.changeType === 'positive' ? 'text-green-600' :
                  stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {stat.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {language === 'en' ? 'Sales Trend' : 'የሽያጭ አዝማሚያ'}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value} ETB`, 'Sales']} />
              <Bar dataKey="sales" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Items Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {language === 'en' ? 'Top Selling Items' : 'በጣም የሚሸጡ እቃዎች'}
          </h3>
          {topItems.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={topItems}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props) => {
                    const { name, percent } = props as { name?: string; percent?: number };
                    return `${name ?? ''} ${(((percent ?? 0) * 100).toFixed(0))}%`;
                  }}
                  
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="sales"
                >
                  {topItems.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-300">
              <p className="text-gray-500">{language === 'en' ? 'No sales data available' : 'የሽያጭ መረጃ አልተገኘም'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center mb-4">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <h3 className="text-lg font-semibold text-red-800">
              {t('lowStockAlerts', language)}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockProducts.map((product) => (
              <div key={product.id} className="bg-white p-4 rounded-lg border border-red-200">
                <h4 className="font-medium text-gray-900">
                  {language === 'en' ? product.name : product.nameAm}
                </h4>
                <p className="text-sm text-red-600">
                  {language === 'en' ? 'Current' : 'አሁን'}: {product.currentStock}{product.unit}
                </p>
                <p className="text-sm text-gray-600">
                  {language === 'en' ? 'Minimum' : 'ዝቅተኛ'}: {product.minStock}{product.unit}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            {t('recentTransactions', language)}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('time', language)}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('total', language)}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {saleTransactions.slice(0, 5).map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(transaction.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.items.map((item, index) => {
                      const recipe = recipes.find(r => r.id === item.recipeId);
                      return (
                        <div key={index}>
                          {language === 'en' ? recipe?.name : recipe?.nameAm} x{item.quantity}
                        </div>
                      );
                    })}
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

export default Dashboard;