import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// GET /api/reports/today - Get today's summary (manager only)
router.get('/today', requireRole(['manager']), async (_req, res, next) => {
  try {
    const start = new Date(); 
    start.setHours(0,0,0,0);
    const end = new Date(); 
    end.setHours(23,59,59,999);
    
    const sales = await prisma.saleTransaction.findMany({ 
      where: { timestamp: { gte: start, lte: end } } 
    });
    
    const totalSales = sales.reduce((sum: number, txn: { total: number }) => sum + txn.total, 0);
    const totalTransactions = sales.length;
    
    const byPayment = sales.reduce((acc: Record<string, number>, s: { paymentMethod: string; total: number }) => {
      acc[s.paymentMethod] = (acc[s.paymentMethod] || 0) + s.total;
      return acc;
    }, {} as Record<string, number>);

    // Calculate profit from billed orders
    const billedOrders = await prisma.order.findMany({ 
      where: { billedAt: { gte: start, lte: end } }, 
      include: { items: { include: { recipe: true } } } 
    });
    
    const profit = billedOrders.reduce((sum: number, o: { items: { unitPrice: number; quantity: number; recipe: { costPrice: number | null } }[] }) =>
      sum + o.items.reduce((ps: number, i: { unitPrice: number; quantity: number; recipe: { costPrice: number | null } }) => 
        ps + ((i.unitPrice - (i.recipe.costPrice || 0)) * i.quantity), 0)
    , 0);

    // Get low stock products
    const products = await prisma.product.findMany();
    const lowStock = products.filter((p: { currentStock: number; minStock: number }) => p.currentStock <= p.minStock);

    // Get order statistics
    const totalOrders = await prisma.order.count({
      where: { createdAt: { gte: start, lte: end } }
    });

    const completedOrders = await prisma.order.count({
      where: { 
        createdAt: { gte: start, lte: end },
        status: 'billed'
      }
    });

    res.json({ 
      totalSales, 
      totalTransactions,
      averageSale: totalTransactions > 0 ? totalSales / totalTransactions : 0,
      profit, 
      profitMargin: totalSales > 0 ? (profit / totalSales) * 100 : 0,
      byPayment, 
      lowStock,
      totalOrders,
      completedOrders,
      pendingOrders: totalOrders - completedOrders
    });
  } catch (e) { next(e); }
});

// GET /api/reports/sales-by-product - Get sales by product (manager only)
router.get('/sales-by-product', requireRole(['manager']), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate as string) : new Date();
    const end = endDate ? new Date(endDate as string) : new Date();
    
    if (startDate) start.setHours(0,0,0,0);
    if (endDate) end.setHours(23,59,59,999);
    
    const orders = await prisma.order.findMany({ 
      where: { 
        billedAt: { gte: start, lte: end },
        status: 'billed'
      }, 
      include: { items: { include: { recipe: true } } } 
    });
    
    const map = new Map<string, { 
      recipeId: string; 
      name: string; 
      total: number; 
      quantity: number; 
      averagePrice: number 
    }>();
    
    for (const order of orders) {
      for (const item of order.items) {
        const entry = map.get(item.recipeId) || { 
          recipeId: item.recipeId,
          name: item.recipe.name, 
          total: 0, 
          quantity: 0,
          averagePrice: 0
        };
        entry.total += item.unitPrice * item.quantity;
        entry.quantity += item.quantity;
        map.set(item.recipeId, entry);
      }
    }

    // Calculate average prices
    for (const [_, entry] of map) {
      entry.averagePrice = entry.quantity > 0 ? entry.total / entry.quantity : 0;
    }

    const result = Array.from(map.values()).sort((a, b) => b.total - a.total);
    res.json(result);
  } catch (e) { next(e); }
});

// GET /api/reports/sales-by-payment - Get sales by payment method (manager only)
router.get('/sales-by-payment', requireRole(['manager']), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate as string) : new Date();
    const end = endDate ? new Date(endDate as string) : new Date();
    
    if (startDate) start.setHours(0,0,0,0);
    if (endDate) end.setHours(23,59,59,999);
    
    const sales = await prisma.saleTransaction.findMany({ 
      where: { timestamp: { gte: start, lte: end } } 
    });
    
    const byPayment = sales.reduce((acc: Record<string, { 
      total: number; 
      count: number; 
      average: number 
    }>, s: { paymentMethod: string; total: number }) => {
      if (!acc[s.paymentMethod]) {
        acc[s.paymentMethod] = { total: 0, count: 0, average: 0 };
      }
      acc[s.paymentMethod].total += s.total;
      acc[s.paymentMethod].count += 1;
      acc[s.paymentMethod].average = acc[s.paymentMethod].total / acc[s.paymentMethod].count;
      return acc;
    }, {});

    res.json(byPayment);
  } catch (e) { next(e); }
});

// GET /api/reports/stock-summary - Get stock summary (manager only)
router.get('/stock-summary', requireRole(['manager']), async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany();
    
    const totalProducts = products.length;
    const lowStockProducts = products.filter((p: { currentStock: number; minStock: number }) => p.currentStock <= p.minStock);
    const outOfStockProducts = products.filter((p: { currentStock: number }) => p.currentStock === 0);
    const totalValue = products.reduce((sum: number, p: { currentStock: number; costPrice: number }) => sum + (p.currentStock * p.costPrice), 0);
    
    const categories = products.reduce((acc: Record<string, { count: number; value: number }>, p: { category: string; currentStock: number; costPrice: number }) => {
      if (!acc[p.category]) {
        acc[p.category] = { count: 0, value: 0 };
      }
      acc[p.category].count += 1;
      acc[p.category].value += p.currentStock * p.costPrice;
      return acc;
    }, {});

    res.json({
      totalProducts,
      lowStockProducts: lowStockProducts.length,
      outOfStockProducts: outOfStockProducts.length,
      inStockProducts: totalProducts - outOfStockProducts.length,
      totalValue,
      categories,
      lowStockItems: lowStockProducts.map((p: { id: string; name: string; currentStock: number; minStock: number; category: string }) => ({
        id: p.id,
        name: p.name,
        currentStock: p.currentStock,
        minStock: p.minStock,
        category: p.category
      }))
    });
  } catch (e) { next(e); }
});

// GET /api/reports/orders-summary - Get orders summary (manager only)
router.get('/orders-summary', requireRole(['manager']), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate as string) : new Date();
    const end = endDate ? new Date(endDate as string) : new Date();
    
    if (startDate) start.setHours(0,0,0,0);
    if (endDate) end.setHours(23,59,59,999);

    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { items: true }
    });

    const totalOrders = orders.length;
    const completedOrders = orders.filter((o: { status: string }) => o.status === 'billed').length;
    const pendingOrders = orders.filter((o: { status: string }) => ['pending', 'accepted', 'in_progress'].includes(o.status)).length;
    const readyOrders = orders.filter((o: { status: string }) => o.status === 'ready_for_billing').length;

    const totalRevenue = orders
      .filter((o: { status: string }) => o.status === 'billed')
      .reduce((sum: number, o: { totalAmount: number }) => sum + o.totalAmount, 0);

    const averageOrderValue = completedOrders > 0 ? totalRevenue / completedOrders : 0;

    // Orders by status
    const byStatus = orders.reduce((acc: Record<string, number>, o: { status: string }) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalOrders,
      completedOrders,
      pendingOrders,
      readyOrders,
      totalRevenue,
      averageOrderValue,
      byStatus,
      period: {
        startDate: start.toISOString(),
        endDate: end.toISOString()
      }
    });
  } catch (e) { next(e); }
});

// GET /api/reports/hourly-sales - Get hourly sales data (manager only)
router.get('/hourly-sales', requireRole(['manager']), async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date as string) : new Date();
    const start = new Date(targetDate);
    start.setHours(0,0,0,0);
    const end = new Date(targetDate);
    end.setHours(23,59,59,999);
    
    const sales = await prisma.saleTransaction.findMany({
      where: { timestamp: { gte: start, lte: end } }
    });

    const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      sales: 0,
      transactions: 0
    }));

    sales.forEach((sale: { timestamp: Date; total: number }) => {
      const hour = sale.timestamp.getHours();
      hourlyData[hour].sales += sale.total;
      hourlyData[hour].transactions += 1;
    });

    res.json(hourlyData);
  } catch (e) { next(e); }
});

export default router;