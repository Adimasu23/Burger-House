import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, CreditCard, Banknote, User } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { t } from '../utils/translations';
import toast from 'react-hot-toast';

interface CartItem {
  recipeId: string;
  quantity: number;
}

const POSSystem: React.FC = () => {
  const { recipes, language, createOrder, products, currentUser, processSale } = useStore();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [tableNumber, setTableNumber] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  const addToCart = (recipeId: string) => {
    const recipe = recipes.find(r => r.id === recipeId);
    if (!recipe) return;

    // Check if ingredients are available
    const canMake = recipe.items.every(ingredient => {
      const product = products.find(p => p.id === ingredient.productId);
      return product && product.currentStock >= ingredient.quantity;
    });

    if (!canMake) {
      toast.error(language === 'en' ? 'Insufficient ingredients' : 'በቂ ንጥረ ነገሮች የሉም');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.recipeId === recipeId);
      if (existing) {
        return prev.map(item =>
          item.recipeId === recipeId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { recipeId, quantity: 1 }];
    });
  };

  const updateQuantity = (recipeId: string, change: number) => {
    setCart(prev => {
      const updated = prev.map(item => {
        if (item.recipeId === recipeId) {
          const newQuantity = item.quantity + change;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
      
      return updated;
    });
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const recipe = recipes.find(r => r.id === item.recipeId);
      return total + (recipe?.salesPrice || 0) * item.quantity;
    }, 0);
  };

  const handlePayment = (method: 'cash' | 'card') => {
    if (cart.length === 0) {
      toast.error(language === 'en' ? 'Cart is empty' : 'ጋሪው ባዶ ነው');
      return;
    }

    processSale(cart, method);
    setCart([]);
    setShowPayment(false);
  };

  const handleCreateOrder = () => {
    if (cart.length === 0) {
      toast.error(language === 'en' ? 'Cart is empty' : 'ጋሪው ባዶ ነው');
      return;
    }

    // Process the order
    createOrder(cart, tableNumber, orderNotes, currentUser ?? undefined);
    setCart([]);
    setShowOrderForm(false);
    setTableNumber('');
    setOrderNotes('');
  };

  const clearCart = () => {
    setCart([]);
    setShowPayment(false);
  };

  const menuItems = recipes.filter(recipe => recipe.category !== 'Drinks');
  const drinkItems = recipes.filter(recipe => recipe.category === 'Drinks');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Menu Items */}
      <div className="lg:col-span-2 space-y-6">
        {/* Burgers & Food */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {language === 'en' ? 'Food Items' : 'የምግብ እቃዎች'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {menuItems.map((recipe) => {
              const canMake = recipe.items.every(ingredient => {
                const product = products.find(p => p.id === ingredient.productId);
                return product && product.currentStock >= ingredient.quantity;
              });

              return (
                <button
                  key={recipe.id}
                  onClick={() => addToCart(recipe.id)}
                  disabled={!canMake}
                  className={`p-6 rounded-xl text-left transition-all duration-200 ${
                    canMake
                      ? 'bg-white border-2 border-orange-200 hover:border-orange-400 hover:shadow-lg'
                      : 'bg-gray-100 border-2 border-gray-200 cursor-not-allowed opacity-50'
                  }`}
                >
                  <div className="text-4xl mb-2">
                    {recipe.category === 'Burgers' ? '🍔' : recipe.category === 'Sides' ? '🍟' : '🥤'}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {language === 'en' ? recipe.name : recipe.nameAm}
                  </h3>
                  <p className="text-lg font-bold text-orange-600">
                    {recipe.salesPrice} ETB
                  </p>
                  {!canMake && (
                    <p className="text-xs text-red-500 mt-1">
                      {language === 'en' ? 'Out of stock' : 'ከአክሲዮን ወጥቷል'}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drinks */}
        {drinkItems.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {language === 'en' ? 'Beverages' : 'መጠጦች'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {drinkItems.map((recipe) => {
                const canMake = recipe.items.every(ingredient => {
                  const product = products.find(p => p.id === ingredient.productId);
                  return product && product.currentStock >= ingredient.quantity;
                });

                return (
                  <button
                    key={recipe.id}
                    onClick={() => addToCart(recipe.id)}
                    disabled={!canMake}
                    className={`p-4 rounded-xl text-left transition-all duration-200 ${
                      canMake
                        ? 'bg-white border-2 border-blue-200 hover:border-blue-400 hover:shadow-lg'
                        : 'bg-gray-100 border-2 border-gray-200 cursor-not-allowed opacity-50'
                    }`}
                  >
                    <div className="text-3xl mb-2">🥤</div>
                    <h3 className="font-medium text-gray-900 text-sm mb-1">
                      {language === 'en' ? recipe.name : recipe.nameAm}
                    </h3>
                    <p className="text-sm font-bold text-blue-600">
                      {recipe.salesPrice} ETB
                    </p>
                    {!canMake && (
                      <p className="text-xs text-red-500 mt-1">
                        {language === 'en' ? 'Out of stock' : 'ከአክሲዮን ወጥቷል'}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Cart */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 h-fit sticky top-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" />
            {language === 'en' ? 'Order' : 'ትዕዛዝ'}
          </h2>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-sm text-red-600 hover:text-red-800"
            >
              {language === 'en' ? 'Clear' : 'አጽዳ'}
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">
              {language === 'en' ? 'Your cart is empty' : 'ጋሪዎ ባዶ ነው'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cart Items */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map((item) => {
                const recipe = recipes.find(r => r.id === item.recipeId);
                if (!recipe) return null;

                return (
                  <div key={item.recipeId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {language === 'en' ? recipe.name : recipe.nameAm}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {recipe.salesPrice} ETB each
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.recipeId, -1)}
                        className="w-8 h-8 flex items-center justify-center bg-orange-100 text-orange-600 rounded-full hover:bg-orange-200 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.recipeId, 1)}
                        className="w-8 h-8 flex items-center justify-center bg-orange-100 text-orange-600 rounded-full hover:bg-orange-200 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center text-xl font-bold text-gray-900">
                <span>{t('total', language)}:</span>
                <span>{getCartTotal()} ETB</span>
              </div>
            </div>

            {/* Payment Button */}
            <button
              onClick={() => setShowOrderForm(true)}
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
            >
              {language === 'en' ? 'Create Order' : 'ትዕዛዝ ፍጠር'}
            </button>
          </div>
        )}

        {/* Order Form Modal */}
        {showOrderForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'en' ? 'Create Order' : 'ትዕዛዝ ፍጠር'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'en' ? 'Waiter' : 'አስተናጋጅ'}
                  </label>
                  <div className="flex items-center p-2 bg-gray-50 rounded-lg">
                    <User className="w-4 h-4 mr-2 text-gray-500" />
                    <span className="font-medium">{currentUser?.name}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'en' ? 'Table Number (Optional)' : 'የጠረጴዛ ቁጥር (አማራጭ)'}
                  </label>
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder={language === 'en' ? 'e.g., Table 5' : 'ምሳሌ፣ ጠረጴዛ 5'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'en' ? 'Order Notes (Optional)' : 'የትዕዛዝ ማስታወሻ (አማራጭ)'}
                  </label>
                  <textarea
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder={language === 'en' ? 'Special instructions...' : 'ልዩ መመሪያዎች...'}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowOrderForm(false)}
                    className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {t('cancel', language)}
                  </button>
                  
                  <button
                    onClick={handleCreateOrder}
                    className="flex-1 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    {language === 'en' ? 'Send to Kitchen/Bar' : 'ወደ ኩሽና/ባር ላክ'}
                  </button>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total', language)}:</span>
                  <span>{getCartTotal()} ETB</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPayment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'en' ? 'Select Payment Method' : 'የክፍያ ዘዴ ይምረጡ'}
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => handlePayment('cash')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Banknote className="w-5 h-5 mr-2" />
                  {t('cash', language)}
                </button>
                
                <button
                  onClick={() => handlePayment('card')}
                  className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  {t('card', language)}
                </button>
                
                <button
                  onClick={() => setShowPayment(false)}
                  className="w-full px-4 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  {t('cancel', language)}
                </button>
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between text-lg font-bold">
                  <span>{t('total', language)}:</span>
                  <span>{getCartTotal()} ETB</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default POSSystem;