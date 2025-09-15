import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, DollarSign, Package, Download } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/translations';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

const Reports: React.FC = () => {
  const { 
    saleTransactions, 
    stockTransactions, 
    products, 
    recipes, 
    suppliers,
    language,
    calculateRecipeCostPrice 
  } = useStore();
  
  const [dateRange, setDateRange] = useState(7); // Last 7 days
  const [activeReport, setActiveReport] = useState<'sales' | 'inventory' | 'profit' | 'suppliers'>('sales');

  // Date range calculations
  const endDate = new Date();
  const startDate = subDays(endDate, dateRange);

  const filteredSales = saleTransactions.filter(sale => {
    const saleDate = new Date(sale.timestamp);
    return saleDate >= startOfDay(startDate) && saleDate <= endOfDay(endDate);
  });

  const filteredStockTransactions = stockTransactions.filter(transaction => {
    const transactionDate = new Date(transaction.timestamp);
    return transactionDate >= startOfDay(startDate) && transactionDate <= endOfDay(endDate);
  });

  // Sales Analytics
  const dailySalesData = Array.from({ length: dateRange }, (_, i) => {
    const date = subDays(endDate, dateRange - 1 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const daysSales = filteredSales.filter(sale => 
      format(new Date(sale.timestamp), 'yyyy-MM-dd') === dateStr
    );
    
    const totalSales = daysSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalProfit = daysSales.reduce((sum, sale) => {
      return sum + sale.items.reduce((itemSum, item) => {
        const recipe = recipes.find(r => r.id === item.recipeId);
        if (recipe) {
          const costPrice = calculateRecipeCostPrice(recipe);
          return itemSum + ((item.unitPrice - costPrice) * item.quantity);
        }
        return itemSum;
      }, 0);
    }, 0);

    return {
      date: format(date, 'MMM dd'),
      sales: totalSales,
      profit: totalProfit,
      orders: daysSales.length,
    };
  });

  // Top selling items
  const itemSales = filteredSales.flatMap(sale => 
    sale.items.map(item => ({
      recipeId: item.recipeId,
      quantity: item.quantity,
      revenue: item.unitPrice * item.quantity
    }))
  );

  const topSellingItems = recipes
    .map(recipe => ({
      name: language === 'en' ? recipe.name : recipe.nameAm,
      quantity: itemSales
        .filter(item => item.recipeId === recipe.id)
        .reduce((sum, item) => sum + item.quantity, 0),
      revenue: itemSales
        .filter(item => item.recipeId === recipe.id)
        .reduce((sum, item) => sum + item.revenue, 0)
    }))
    .filter(item => item.quantity > 0)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Stock movement data
  const stockMovementData = Array.from({ length: dateRange }, (_, i) => {
    const date = subDays(endDate, dateRange - 1 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayTransactions = filteredStockTransactions.filter(transaction => 
      format(new Date(transaction.timestamp), 'yyyy-MM-dd') === dateStr
    );
    
    const stockIn = dayTransactions
      .filter(t => t.type === 'in')
      .reduce((sum, t) => sum + t.quantity, 0);
    
    const stockOut = dayTransactions
      .filter(t => t.type === 'out')
      .reduce((sum, t) => sum + t.quantity, 0);

    return {
      date: format(date, 'MMM dd'),
      stockIn,
      stockOut,
    };
  });

  // Supplier spending
  const supplierSpending = suppliers
    .map(supplier => ({
      name: supplier.name,
      spent: supplier.totalSpent,
    }))
    .filter(supplier => supplier.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  // Low stock items
  const lowStockItems = products
    .filter(product => product.currentStock <= product.minStock)
    .map(product => ({
      name: language === 'en' ? product.name : product.nameAm,
      current: product.currentStock,
      minimum: product.minStock,
      unit: product.unit,
    }));

  // Summary statistics
  const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalProfit = dailySalesData.reduce((sum, day) => sum + day.profit, 0);
  const totalOrders = filteredSales.length;
  const averageOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5', '#fef3e2'];

  const reportTabs = [
    { id: 'sales', name: language === 'en' ? 'Sales Analysis' : 'የሽያጭ ትንተና', icon: DollarSign },
    { id: 'inventory', name: language === 'en' ? 'Inventory Report' : 'የአክሲዮን ሪፖርት', icon: Package },
    { id: 'profit', name: language === 'en' ? 'Profit Analysis' : 'የትርፍ ትንተና', icon: TrendingUp },
    { id: 'suppliers', name: language === 'en' ? 'Supplier Report' : 'የአቅራቢ ሪፖርት', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {t('reports', language)} & {language === 'en' ? 'Analytics' : 'ትንተና'}
        </h1>
        
        <div className="flex items-center space-x-4">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value={7}>{language === 'en' ? 'Last 7 days' : 'ባለፉት 7 ቀናት'}</option>
            <option value={30}>{language === 'en' ? 'Last 30 days' : 'ባለፉት 30 ቀናት'}</option>
            <option value={90}>{language === 'en' ? 'Last 90 days' : 'ባለፉት 90 ቀናት'}</option>
          </select>
          
          <button className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
            <Download className="w-4 h-4 mr-2" />
            {language === 'en' ? 'Export' : 'ወደ ውጭ ላክ'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('totalSales', language)}</p>
              <p className="text-2xl font-semibold text-gray-900">{totalSales.toFixed(2)} ETB</p>
            </div>
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{t('totalProfit', language)}</p>
              <p className="text-2xl font-semibold text-gray-900">{totalProfit.toFixed(2)} ETB</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{language === 'en' ? 'Total Orders' : 'ጠቅላላ ትዕዛዞች'}</p>
              <p className="text-2xl font-semibold text-gray-900">{totalOrders}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <Package className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{language === 'en' ? 'Avg Order Value' : 'አማካይ የትዕዛዝ ዋጋ'}</p>
              <p className="text-2xl font-semibold text-gray-900">{averageOrderValue.toFixed(2)} ETB</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {reportTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReport(tab.id as typeof activeReport)}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                activeReport === tab.id
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Report Content */}
      {activeReport === 'sales' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Sales Trend' : 'የሽያጭ አዝማሚያ'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value} ETB`, 'Sales']} />
                <Line type="monotone" dataKey="sales" stroke="#f97316" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Selling Items */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Top Selling Items' : 'በጣም የሚሸጡ እቃዎች'}
            </h3>
            {topSellingItems.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={topSellingItems}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="quantity"
                  >
                    {topSellingItems.map((_, index) => (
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
      )}

      {activeReport === 'inventory' && (
        <div className="space-y-6">
          {/* Stock Movement */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Stock Movement' : 'የአክሲዮን እንቅስቃሴ'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockMovementData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="stockIn" fill="#10b981" name={language === 'en' ? 'Stock In' : 'አክሲዮን ግቤት'} />
                <Bar dataKey="stockOut" fill="#ef4444" name={language === 'en' ? 'Stock Out' : 'አክሲዮን መውጫ'} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-red-800 mb-4">
                {t('lowStockAlerts', language)}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lowStockItems.map((item, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg border border-red-200">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-red-600">
                      {language === 'en' ? 'Current' : 'አሁን'}: {item.current}{item.unit}
                    </p>
                    <p className="text-sm text-gray-600">
                      {language === 'en' ? 'Minimum' : 'ዝቅተኛ'}: {item.minimum}{item.unit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeReport === 'profit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profit Trend */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Profit Trend' : 'የትርፍ አዝማሚያ'}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value} ETB`, 'Profit']} />
                <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Profit by Item */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Profit by Item' : 'በእቃ የትርፍ ትንተና'}
            </h3>
            <div className="space-y-3">
              {recipes.map((recipe) => {
                const costPrice = calculateRecipeCostPrice(recipe);
                const profit = recipe.salesPrice - costPrice;
                const profitMargin = recipe.salesPrice > 0 ? (profit / recipe.salesPrice) * 100 : 0;
                
                return (
                  <div key={recipe.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {language === 'en' ? recipe.name : recipe.nameAm}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {language === 'en' ? 'Margin' : 'ትርፍ'}: {profitMargin.toFixed(1)}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">{profit.toFixed(2)} ETB</p>
                      <p className="text-sm text-gray-500">
                        {recipe.salesPrice} - {costPrice.toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeReport === 'suppliers' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {language === 'en' ? 'Supplier Spending Analysis' : 'የአቅራቢ ወጪ ትንተና'}
            </h3>
          </div>
          <div className="p-6">
            {supplierSpending.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={supplierSpending} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip formatter={(value) => [`${value} ETB`, 'Spent']} />
                  <Bar dataKey="spent" fill="#f97316" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">{language === 'en' ? 'No supplier data available' : 'የአቅራቢ መረጃ አልተገኘም'}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;