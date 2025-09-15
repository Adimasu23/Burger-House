import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, ChefHat } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Recipe, RecipeItem } from '../types';
import { t } from '../utils/translations';
import toast from 'react-hot-toast';

const RecipeManagement: React.FC = () => {
  const { recipes, setRecipes, products, language, calculateRecipeCostPrice } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    nameAm: '',
    salesPrice: 0,
    category: 'Burgers' as 'Burgers' | 'Sides' | 'Drinks',
    items: [] as RecipeItem[],
  });

  const filteredRecipes = recipes.filter(recipe =>
    recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    recipe.nameAm.includes(searchTerm)
  );

  const resetForm = () => {
    setFormData({
      name: '',
      nameAm: '',
      salesPrice: 0,
      category: 'Burgers',
      items: [],
    });
    setEditingRecipe(null);
    setShowForm(false);
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { productId: '', quantity: 0, unit: 'pcs' }],
    });
  };

  const updateIngredient = (index: number, field: keyof RecipeItem, value: RecipeItem[keyof RecipeItem]) => {
    const updatedItems = formData.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    );
    setFormData({ ...formData, items: updatedItems });
  };

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.items.length === 0) {
      toast.error('Please add at least one ingredient');
      return;
    }

    const newRecipe: Recipe = {
      id: editingRecipe?.id || Date.now().toString(),
      ...formData,
      costPrice: 0, // Will be calculated
    };

    // Calculate cost price
    newRecipe.costPrice = calculateRecipeCostPrice(newRecipe);

    if (editingRecipe) {
      setRecipes(prev => prev.map(recipe =>
        recipe.id === editingRecipe.id ? newRecipe : recipe
      ));
      toast.success(`Updated ${formData.name}`);
    } else {
      setRecipes(prev => [...prev, newRecipe]);
      toast.success(`Added ${formData.name}`);
    }
    
    resetForm();
  };

  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setFormData({
      name: recipe.name,
      nameAm: recipe.nameAm,
      salesPrice: recipe.salesPrice,
      category: recipe.category,
      items: recipe.items,
    });
    setShowForm(true);
  };

  const handleDelete = (recipe: Recipe) => {
    if (window.confirm(`Are you sure you want to delete ${recipe.name}?`)) {
      setRecipes(prev => prev.filter(r => r.id !== recipe.id));
      toast.success(`Deleted ${recipe.name}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder={language === 'en' ? 'Search recipes...' : 'የምግብ አዘገጃጀት ፈልግ...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          {language === 'en' ? 'Add Recipe' : 'የምግብ አዘገጃጀት ጨምር'}
        </button>
      </div>

      {/* Recipe Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                {editingRecipe ? 
                  (language === 'en' ? 'Edit Recipe' : 'የምግብ አዘገጃጀት አርም') : 
                  (language === 'en' ? 'Add Recipe' : 'የምግብ አዘገጃጀት ጨምር')
                }
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {language === 'en' ? 'Recipe Name' : 'የምግብ አዘገጃጀት ስም'} (English)
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {language === 'en' ? 'Recipe Name' : 'የምግብ አዘገጃጀት ስም'} (አማርኛ)
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nameAm}
                      onChange={(e) => setFormData({...formData, nameAm: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('category', language)}
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value as 'Burgers' | 'Sides' | 'Drinks'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    >
                      <option value="Burgers">Burgers</option>
                      <option value="Sides">Sides</option>
                      <option value="Drinks">Drinks</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('salesPrice', language)} (ETB)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.salesPrice}
                      onChange={(e) => setFormData({...formData, salesPrice: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    />
                  </div>
                </div>

                {/* Ingredients */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {language === 'en' ? 'Ingredients' : 'ንጥረ ነገሮች'}
                    </h3>
                    <button
                      type="button"
                      onClick={addIngredient}
                      className="flex items-center px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      {language === 'en' ? 'Add Ingredient' : 'ንጥረ ነገር ጨምር'}
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 bg-gray-50 rounded-lg">
                        <div>
                          <select
                            value={item.productId}
                            onChange={(e) => {
                              const product = products.find(p => p.id === e.target.value);
                              updateIngredient(index, 'productId', e.target.value);
                              if (product) {
                                updateIngredient(index, 'unit', product.unit);
                              }
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            required
                          >
                            <option value="">{language === 'en' ? 'Select ingredient...' : 'ንጥረ ነገር ምረጥ...'}</option>
                            {products.filter(p => p.type === 'Ingredient' || p.type === 'Drink').map(product => (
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
                            onChange={(e) => updateIngredient(index, 'quantity', parseFloat(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            required
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            value={item.unit}
                            readOnly
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                          />
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => removeIngredient(index)}
                            className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 mx-auto" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={resetForm}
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

      {/* Recipes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map((recipe) => (
          <div key={recipe.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <ChefHat className="w-8 h-8 text-orange-600 mr-3" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {language === 'en' ? recipe.name : recipe.nameAm}
                    </h3>
                    <span className="text-sm text-gray-500">{recipe.category}</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(recipe)}
                    className="text-orange-600 hover:text-orange-900"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(recipe)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{language === 'en' ? 'Cost Price:' : 'የዋጋ ዋጋ:'}</span>
                  <span className="font-medium">{calculateRecipeCostPrice(recipe).toFixed(2)} ETB</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('salesPrice', language)}:</span>
                  <span className="font-medium text-green-600">{recipe.salesPrice} ETB</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{language === 'en' ? 'Profit:' : 'ትርፍ:'}</span>
                  <span className="font-medium text-blue-600">
                    {(recipe.salesPrice - calculateRecipeCostPrice(recipe)).toFixed(2)} ETB
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  {language === 'en' ? 'Ingredients:' : 'ንጥረ ነገሮች:'}
                </h4>
                <div className="space-y-1">
                  {recipe.items.map((item, index) => {
                    const product = products.find(p => p.id === item.productId);
                    return (
                      <div key={index} className="text-xs text-gray-600 flex justify-between">
                        <span>{product ? (language === 'en' ? product.name : product.nameAm) : 'Unknown'}</span>
                        <span>{item.quantity}{item.unit}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecipeManagement;