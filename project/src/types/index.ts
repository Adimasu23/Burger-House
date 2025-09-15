export type ProductType = 'Ingredient' | 'Drink' | 'Packaging';
export type UnitOfMeasure = 'kg' | 'pcs' | 'ml' | 'bottle';
export type Category = 'Meat' | 'Vegetables' | 'Dairy' | 'Condiments' | 'Beverages' | 'Packaging' | 'Sides';

export interface Product {
  id: string;
  name: string;
  nameAm: string; // Amharic name
  type: ProductType;
  unit: UnitOfMeasure;
  costPrice: number;
  salesPrice: number;
  supplier: string;
  category: Category;
  currentStock: number;
  minStock: number;
  lastUpdated: string;
}

export interface RecipeItem {
  productId: string;
  quantity: number;
  unit: UnitOfMeasure;
}

export interface Recipe {
  id: string;
  name: string;
  nameAm: string;
  items: RecipeItem[];
  salesPrice: number;
  costPrice: number;
  category: 'Burgers' | 'Sides' | 'Drinks';
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  suppliedProducts: string[];
  totalSpent: number;
}

export interface StockTransaction {
  id: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  unit: UnitOfMeasure;
  reason: string;
  timestamp: string;
  cost?: number;
  reference?: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: { productId: string; quantity: number; unitCost: number }[];
  status: 'pending' | 'received' | 'cancelled';
  orderDate: string;
  receivedDate?: string;
  totalCost: number;
}

export interface SaleTransaction {
  id: string;
  items: { recipeId: string; quantity: number; unitPrice: number }[];
  total: number;
  timestamp: string;
  paymentMethod: 'cash' | 'card';
  orderId?: string;
  orderNumber?: string;
  waiterId?: string;
}

export type Language = 'en' | 'am';

export type OrderStatus = 'pending' | 'accepted' | 'in-progress' | 'completed' | 'ready-for-billing' | 'billed';
export type StationType = 'kitchen' | 'bar';
export type UserRole = 'waiter' | 'kitchen' | 'bar' | 'cashier' | 'manager';

export interface OrderItem {
  id: string;
  recipeId: string;
  quantity: number;
  unitPrice: number;
  station: StationType;
  status: OrderStatus;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  waiterId: string;
  waiterName: string;
  tableNumber?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  billedAt?: string;
  paymentMethod?: 'cash' | 'card';
  kitchenStatus: OrderStatus;
  barStatus: OrderStatus;
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}

export interface Notification {
  id: string;
  type: 'new-order' | 'order-accepted' | 'order-completed' | 'bill-request';
  title: string;
  message: string;
  orderId: string;
  targetRole: UserRole | 'all';
  createdAt: string;
  read: boolean;
}