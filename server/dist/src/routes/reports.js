"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
// GET /api/reports/today - Get today's summary (manager only)
router.get('/today', (0, auth_1.requireRole)(['manager']), async (_req, res, next) => {
    try {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        const sales = await prisma_1.prisma.saleTransaction.findMany({
            where: { timestamp: { gte: start, lte: end } }
        });
        const totalSales = sales.reduce((sum, txn) => sum + txn.total, 0);
        const totalTransactions = sales.length;
        const byPayment = sales.reduce((acc, s) => {
            acc[s.paymentMethod] = (acc[s.paymentMethod] || 0) + s.total;
            return acc;
        }, {});
        // Calculate profit from billed orders
        const billedOrders = await prisma_1.prisma.order.findMany({
            where: { billedAt: { gte: start, lte: end } },
            include: { items: { include: { recipe: true } } }
        });
        const profit = billedOrders.reduce((sum, o) => sum + o.items.reduce((ps, i) => ps + ((i.unitPrice - (i.recipe.costPrice || 0)) * i.quantity), 0), 0);
        // Get low stock products
        const products = await prisma_1.prisma.product.findMany();
        const lowStock = products.filter((p) => p.currentStock <= p.minStock);
        // Get order statistics
        const totalOrders = await prisma_1.prisma.order.count({
            where: { createdAt: { gte: start, lte: end } }
        });
        const completedOrders = await prisma_1.prisma.order.count({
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
    }
    catch (e) {
        next(e);
    }
});
// GET /api/reports/sales-by-product - Get sales by product (manager only)
router.get('/sales-by-product', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        const start = startDate ? new Date(startDate) : new Date();
        const end = endDate ? new Date(endDate) : new Date();
        if (startDate)
            start.setHours(0, 0, 0, 0);
        if (endDate)
            end.setHours(23, 59, 59, 999);
        const orders = await prisma_1.prisma.order.findMany({
            where: {
                billedAt: { gte: start, lte: end },
                status: 'billed'
            },
            include: { items: { include: { recipe: true } } }
        });
        const map = new Map();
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
    }
    catch (e) {
        next(e);
    }
});
// GET /api/reports/sales-by-payment - Get sales by payment method (manager only)
router.get('/sales-by-payment', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        const start = startDate ? new Date(startDate) : new Date();
        const end = endDate ? new Date(endDate) : new Date();
        if (startDate)
            start.setHours(0, 0, 0, 0);
        if (endDate)
            end.setHours(23, 59, 59, 999);
        const sales = await prisma_1.prisma.saleTransaction.findMany({
            where: { timestamp: { gte: start, lte: end } }
        });
        const byPayment = sales.reduce((acc, s) => {
            if (!acc[s.paymentMethod]) {
                acc[s.paymentMethod] = { total: 0, count: 0, average: 0 };
            }
            acc[s.paymentMethod].total += s.total;
            acc[s.paymentMethod].count += 1;
            acc[s.paymentMethod].average = acc[s.paymentMethod].total / acc[s.paymentMethod].count;
            return acc;
        }, {});
        res.json(byPayment);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/reports/stock-summary - Get stock summary (manager only)
router.get('/stock-summary', (0, auth_1.requireRole)(['manager']), async (_req, res, next) => {
    try {
        const products = await prisma_1.prisma.product.findMany();
        const totalProducts = products.length;
        const lowStockProducts = products.filter((p) => p.currentStock <= p.minStock);
        const outOfStockProducts = products.filter((p) => p.currentStock === 0);
        const totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
        const categories = products.reduce((acc, p) => {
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
            lowStockItems: lowStockProducts.map((p) => ({
                id: p.id,
                name: p.name,
                currentStock: p.currentStock,
                minStock: p.minStock,
                category: p.category
            }))
        });
    }
    catch (e) {
        next(e);
    }
});
// GET /api/reports/orders-summary - Get orders summary (manager only)
router.get('/orders-summary', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        const start = startDate ? new Date(startDate) : new Date();
        const end = endDate ? new Date(endDate) : new Date();
        if (startDate)
            start.setHours(0, 0, 0, 0);
        if (endDate)
            end.setHours(23, 59, 59, 999);
        const orders = await prisma_1.prisma.order.findMany({
            where: { createdAt: { gte: start, lte: end } },
            include: { items: true }
        });
        const totalOrders = orders.length;
        const completedOrders = orders.filter((o) => o.status === 'billed').length;
        const pendingOrders = orders.filter((o) => ['pending', 'accepted', 'in_progress'].includes(o.status)).length;
        const readyOrders = orders.filter((o) => o.status === 'ready_for_billing').length;
        const totalRevenue = orders
            .filter((o) => o.status === 'billed')
            .reduce((sum, o) => sum + o.totalAmount, 0);
        const averageOrderValue = completedOrders > 0 ? totalRevenue / completedOrders : 0;
        // Orders by status
        const byStatus = orders.reduce((acc, o) => {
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
    }
    catch (e) {
        next(e);
    }
});
// GET /api/reports/hourly-sales - Get hourly sales data (manager only)
router.get('/hourly-sales', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { date } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        const start = new Date(targetDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(targetDate);
        end.setHours(23, 59, 59, 999);
        const sales = await prisma_1.prisma.saleTransaction.findMany({
            where: { timestamp: { gte: start, lte: end } }
        });
        const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
            hour,
            sales: 0,
            transactions: 0
        }));
        sales.forEach((sale) => {
            const hour = sale.timestamp.getHours();
            hourlyData[hour].sales += sale.total;
            hourlyData[hour].transactions += 1;
        });
        res.json(hourlyData);
    }
    catch (e) {
        next(e);
    }
});
exports.default = router;
