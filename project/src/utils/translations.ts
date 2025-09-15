import { Language } from '../types';

export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    products: 'Products',
    stock: 'Stock',
    recipes: 'Recipes',
    pos: 'POS',
    suppliers: 'Suppliers',
    reports: 'Reports',
    
    // Dashboard
    lowStockAlerts: 'Low Stock Alerts',
    salesToday: 'Sales Today',
    totalSales: 'Total Sales',
    totalProfit: 'Total Profit',
    recentTransactions: 'Recent Transactions',
    
    // Products
    addProduct: 'Add Product',
    productName: 'Product Name',
    productType: 'Product Type',
    unitOfMeasure: 'Unit of Measure',
    costPrice: 'Cost Price',
    salesPrice: 'Sales Price',
    supplier: 'Supplier',
    category: 'Category',
    currentStock: 'Current Stock',
    minStock: 'Minimum Stock',
    
    // POS
    cheeseburger: 'Cheeseburger',
    chickenBurger: 'Chicken Burger',
    fries: 'Fries',
    cola: 'Cola 500ml',
    total: 'Total',
    cash: 'Cash',
    card: 'Card',
    completeSale: 'Complete Sale',
    selectPaymentMethod: 'Select Payment Method',
    
    // Stock
    stockIn: 'Stock In',
    stockOut: 'Stock Out',
    quantity: 'Quantity',
    reason: 'Reason',
    
    // Reports
    dailyUsage: 'Daily Usage',
    salesReports: 'Sales Reports',
    profitAnalysis: 'Profit Analysis',
    
    // Common
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    submit: 'Submit',
    close: 'Close',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    date: 'Date',
    time: 'Time',
    status: 'Status',
  },
  am: {
    // Navigation
    dashboard: 'መሪ ገጽ',
    products: 'ምርቶች',
    stock: 'አክሲዮን',
    recipes: 'የምግብ አዘገጃጀት',
    pos: 'POS',
    suppliers: 'አቅራቢዎች',
    reports: 'ሪፖርቶች',
    
    // Dashboard
    lowStockAlerts: 'ዝቅተኛ አክሲዮን ማስጠንቀቂያዎች',
    salesToday: 'ዛሬ ሽያጭ',
    totalSales: 'ጠቅላላ ሽያጭ',
    totalProfit: 'ጠቅላላ ትርፍ',
    recentTransactions: 'የቅርብ ጊዜ ግብይቶች',
    
    // Products
    addProduct: 'ምርት ጨምር',
    productName: 'የምርት ስም',
    productType: 'የምርት አይነት',
    unitOfMeasure: 'የመለኪያ አሃድ',
    costPrice: 'የዋጋ ዋጋ',
    salesPrice: 'የሽያጭ ዋጋ',
    supplier: 'አቅራቢ',
    category: 'ምድብ',
    currentStock: 'የአሁን አክሲዮን',
    minStock: 'ዝቅተኛ አክሲዮን',
    
    // POS
    cheeseburger: 'ቺዝ በርገር',
    chickenBurger: 'ዶሮ በርገር',
    fries: 'ጥብስ',
    cola: 'ኮላ 500ml',
    total: 'ጠቅላላ',
    cash: 'ጥሬ ገንዘብ',
    card: 'ካርድ',
    completeSale: 'ሽያጭ አጠናቅቅ',
    selectPaymentMethod: 'የክፍያ ዘዴ ይምረጡ',
    
    // Stock
    stockIn: 'አክሲዮን ግቤት',
    stockOut: 'አክሲዮን መውጫ',
    quantity: 'መጠን',
    reason: 'ምክንያት',
    
    // Reports
    dailyUsage: 'ዕለታዊ አጠቃቀም',
    salesReports: 'የሽያጭ ሪፖርቶች',
    profitAnalysis: 'የትርፍ ትንተና',
    
    // Common
    save: 'አስቀምጥ',
    cancel: 'ሰርዝ',
    edit: 'አርም',
    delete: 'ሰርዝ',
    add: 'ጨምር',
    submit: 'ላክ',
    close: 'ዝጋ',
    name: 'ስም',
    phone: 'ስልክ',
    email: 'ኢሜይል',
    date: 'ቀን',
    time: 'ሰዓት',
    status: 'ሁኔታ',
  }
};

export const t = (key: keyof typeof translations.en, language: Language = 'en'): string => {
  return translations[language][key] || key;
};