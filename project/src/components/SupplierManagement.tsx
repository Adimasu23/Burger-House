import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, Phone, Mail, Package } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Supplier, PurchaseOrder } from '../types';
import { t } from '../utils/translations';
import toast from 'react-hot-toast';

const SupplierManagement: React.FC = () => {
  const { 
    suppliers, 
    setSuppliers, 
    products, 
    purchaseOrders, 
    setPurchaseOrders,
    addStockTransaction,
    language 
  } = useStore();
  
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'suppliers' | 'orders'>('suppliers');
  
  const [supplierFormData, setSupplierFormData] = useState({
    name: '',
    phone: '',
    email: '',
    suppliedProducts: [] as string[],
  });

  const [purchaseFormData, setPurchaseFormData] = useState({
    supplierId: '',
    items: [] as { productId: string; quantity: number; unitCost: number }[],
  });

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.phone.includes(searchTerm)
  );

  const resetSupplierForm = () => {
    setSupplierFormData({
      name: '',
      phone: '',
      email: '',
      suppliedProducts: [],
    });
    setEditingSupplier(null);
    setShowSupplierForm(false);
  };

  const resetPurchaseForm = () => {
    setPurchaseFormData({
      supplierId: '',
      items: [],
    });
    setShowPurchaseForm(false);
  };

  const handleSupplierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingSupplier) {
      setSuppliers(prev => prev.map(supplier =>
        supplier.id === editingSupplier.id
          ? {
              ...supplier,
              ...supplierFormData,
            }
          : supplier
      ));
      toast.success(`Updated ${supplierFormData.name}`);
    } else {
      const newSupplier: Supplier = {
        id: Date.now().toString(),
        ...supplierFormData,
        totalSpent: 0,
      };
      setSuppliers(prev => [...prev, newSupplier]);
      toast.success(`Added ${supplierFormData.name}`);
    }
    
    resetSupplierForm();
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (purchaseFormData.items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    const totalCost = purchaseFormData.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitCost), 0
    );

    const newPurchaseOrder: PurchaseOrder = {
      id: Date.now().toString(),
      supplierId: purchaseFormData.supplierId,
      items: purchaseFormData.items,
      status: 'received', // Auto-receive for demo
      orderDate: new Date().toISOString(),
      receivedDate: new Date().toISOString(),
      totalCost,
    };

    setPurchaseOrders(prev => [...prev, newPurchaseOrder]);

    // Add stock for each item
    purchaseFormData.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        addStockTransaction({
          productId: item.productId,
          type: 'in',
          quantity: item.quantity,
          unit: product.unit,
          reason: `Purchase Order #${newPurchaseOrder.id}`,
          cost: item.unitCost * item.quantity,
        });
      }
    });

    // Update supplier total spent
    setSuppliers(prev => prev.map(supplier =>
      supplier.id === purchaseFormData.supplierId
        ? { ...supplier, totalSpent: supplier.totalSpent + totalCost }
        : supplier
    ));

    toast.success(`Purchase order created and received`);
    resetPurchaseForm();
  };

  const handleEditSupplier = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setSupplierFormData({
      name: supplier.name,
      phone: supplier.phone,
      email: supplier.email || '',
      suppliedProducts: supplier.suppliedProducts,
    });
    setShowSupplierForm(true);
  };

  const handleDeleteSupplier = (supplier: Supplier) => {
    if (window.confirm(`Are you sure you want to delete ${supplier.name}?`)) {
      setSuppliers(prev => prev.filter(s => s.id !== supplier.id));
      toast.success(`Deleted ${supplier.name}`);
    }
  };

  const addPurchaseItem = () => {
    setPurchaseFormData({
      ...purchaseFormData,
      items: [...purchaseFormData.items, { productId: '', quantity: 0, unitCost: 0 }],
    });
  };

  const updatePurchaseItem = (index: number, field: 'productId' | 'quantity' | 'unitCost', value: string | number) => {
    const updatedItems = purchaseFormData.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    );
    setPurchaseFormData({ ...purchaseFormData, items: updatedItems });
  };

  const removePurchaseItem = (index: number) => {
    setPurchaseFormData({
      ...purchaseFormData,
      items: purchaseFormData.items.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex space-x-4">
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'suppliers'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {t('suppliers', language)}
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'orders'
                ? 'bg-orange-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {language === 'en' ? 'Purchase Orders' : 'የግዢ ትዕዛዞች'}
          </button>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setShowSupplierForm(true)}
            className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            {language === 'en' ? 'Add Supplier' : 'አቅራቢ ጨምር'}
          </button>
          <button
            onClick={() => setShowPurchaseForm(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-5 h-5 mr-2" />
            {language === 'en' ? 'New Purchase' : 'አዲስ ግዢ'}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder={language === 'en' ? 'Search suppliers...' : 'አቅራቢዎችን ፈልግ...'}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
        />
      </div>

      {/* Supplier Form Modal */}
      {showSupplierForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                {editingSupplier ? 
                  (language === 'en' ? 'Edit Supplier' : 'አቅራቢ አርም') : 
                  (language === 'en' ? 'Add Supplier' : 'አቅራቢ ጨምር')
                }
              </h2>
              
              <form onSubmit={handleSupplierSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('name', language)}
                  </label>
                  <input
                    type="text"
                    required
                    value={supplierFormData.name}
                    onChange={(e) => setSupplierFormData({...supplierFormData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('phone', language)}
                    </label>
                    <input
                      type="tel"
                      required
                      value={supplierFormData.phone}
                      onChange={(e) => setSupplierFormData({...supplierFormData, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('email', language)}
                    </label>
                    <input
                      type="email"
                      value={supplierFormData.email}
                      onChange={(e) => setSupplierFormData({...supplierFormData, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'en' ? 'Supplied Products' : 'የሚያቀርባቸው ምርቶች'}
                  </label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-3">
                    {products.map(product => (
                      <label key={product.id} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={supplierFormData.suppliedProducts.includes(product.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSupplierFormData({
                                ...supplierFormData,
                                suppliedProducts: [...supplierFormData.suppliedProducts, product.id]
                              });
                            } else {
                              setSupplierFormData({
                                ...supplierFormData,
                                suppliedProducts: supplierFormData.suppliedProducts.filter(id => id !== product.id)
                              });
                            }
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm">{language === 'en' ? product.name : product.nameAm}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetSupplierForm}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {t('cancel', language)}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    {t('save', language)}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Order Form Modal */}
      {showPurchaseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                {language === 'en' ? 'Create Purchase Order' : 'የግዢ ትዕዛዝ ፍጠር'}
              </h2>
              
              <form onSubmit={handlePurchaseSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('supplier', language)}
                  </label>
                  <select
                    required
                    value={purchaseFormData.supplierId}
                    onChange={(e) => setPurchaseFormData({...purchaseFormData, supplierId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option value="">{language === 'en' ? 'Select supplier...' : 'አቅራቢ ምረጥ...'}</option>
                    {suppliers.map(supplier => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {language === 'en' ? 'Items' : 'እቃዎች'}
                    </h3>
                    <button
                      type="button"
                      onClick={addPurchaseItem}
                      className="flex items-center px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      {language === 'en' ? 'Add Item' : 'እቃ ጨምር'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {purchaseFormData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                        <div>
                          <select
                            value={item.productId}
                            onChange={(e) => updatePurchaseItem(index, 'productId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            required
                          >
                            <option value="">{language === 'en' ? 'Select product...' : 'ምርት ምረጥ...'}</option>
                            {products.map(product => (
                              <option key={product.id} value={product.id}>
                                {language === 'en' ? product.name : product.nameAm}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            placeholder={t('quantity', language)}
                            value={item.quantity}
                            onChange={(e) => updatePurchaseItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            required
                          />
                        </div>
                        <div>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder={language === 'en' ? 'Unit Cost (ETB)' : 'የአንድ ዋጋ (ETB)'}
                            value={item.unitCost}
                            onChange={(e) => updatePurchaseItem(index, 'unitCost', parseFloat(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            required
                          />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => removePurchaseItem(index)}
                            className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 mx-auto" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {purchaseFormData.items.length > 0 && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <div className="flex justify-between text-lg font-semibold">
                        <span>{t('total', language)}:</span>
                        <span>
                          {purchaseFormData.items.reduce((sum, item) => 
                            sum + (item.quantity * item.unitCost), 0
                          ).toFixed(2)} ETB
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetPurchaseForm}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {t('cancel', language)}
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    {language === 'en' ? 'Create & Receive Order' : 'ትዕዛዝ ፍጠር እና ተቀበል'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab === 'suppliers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((supplier) => (
            <div key={supplier.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditSupplier(supplier)}
                    className="text-orange-600 hover:text-orange-900"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteSupplier(supplier)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {supplier.phone}
                </div>
                {supplier.email && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    {supplier.email}
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <Package className="w-4 h-4 mr-2" />
                  {supplier.suppliedProducts.length} {language === 'en' ? 'products' : 'ምርቶች'}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{language === 'en' ? 'Total Spent:' : 'ጠቅላላ ወጪ:'}</span>
                  <span className="font-medium text-green-600">{supplier.totalSpent.toFixed(2)} ETB</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {language === 'en' ? 'Order ID' : 'የትዕዛዝ መለያ'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('supplier', language)}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {language === 'en' ? 'Items' : 'እቃዎች'}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('total', language)}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('date', language)}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('status', language)}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {purchaseOrders.map((order) => {
                  const supplier = suppliers.find(s => s.id === order.supplierId);
                  return (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{order.id.slice(-6)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {supplier?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {order.items.map((item, index) => {
                          const product = products.find(p => p.id === item.productId);
                          return (
                            <div key={index}>
                              {product ? (language === 'en' ? product.name : product.nameAm) : 'Unknown'} x{item.quantity}
                            </div>
                          );
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.totalCost.toFixed(2)} ETB
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'received' 
                            ? 'bg-green-100 text-green-800' 
                            : order.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {order.status === 'received' ? 
                            (language === 'en' ? 'Received' : 'ተቀብሏል') : 
                            order.status === 'pending' ?
                            (language === 'en' ? 'Pending' : 'በመጠባበቅ ላይ') :
                            (language === 'en' ? 'Cancelled' : 'ተሰርዟል')
                          }
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplierManagement;