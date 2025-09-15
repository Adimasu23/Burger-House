"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
// GET /api/sales - Get all sales transactions
router.get('/', async (req, res, next) => {
    try {
        const { startDate, endDate, paymentMethod, limit = '50' } = req.query;
        const where = {};
        if (startDate || endDate) {
            where.timestamp = {};
            if (startDate)
                where.timestamp.gte = new Date(startDate);
            if (endDate)
                where.timestamp.lte = new Date(endDate);
        }
        if (paymentMethod)
            where.paymentMethod = paymentMethod;
        const sales = await prisma_1.prisma.saleTransaction.findMany({
            where,
            include: {
                order: { include: { items: { include: { recipe: true } } } },
                waiter: true
            },
            orderBy: { timestamp: 'desc' },
            take: parseInt(limit)
        });
        res.json(sales);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/sales/:id - Get single sale transaction
router.get('/:id', async (req, res, next) => {
    try {
        const sale = await prisma_1.prisma.saleTransaction.findUnique({
            where: { id: req.params.id },
            include: {
                order: { include: { items: { include: { recipe: true } } } },
                waiter: true
            }
        });
        if (!sale)
            return res.status(404).json({ error: 'Sale not found' });
        res.json(sale);
    }
    catch (e) {
        next(e);
    }
});
// POST /api/sales - Process sale (cashier only)
router.post('/', (0, auth_1.requireRole)(['cashier']), async (req, res, next) => {
    try {
        const { orderId, paymentMethod } = req.body;
        if (!orderId || !paymentMethod) {
            return res.status(400).json({ error: 'Order ID and payment method are required' });
        }
        const order = await prisma_1.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: {
                        recipe: {
                            include: {
                                items: {
                                    include: { product: true }
                                }
                            }
                        }
                    }
                }
            }
        });
        if (!order)
            return res.status(404).json({ error: 'Order not found' });
        if (order.status === 'billed')
            return res.status(400).json({ error: 'Order already billed' });
        // Deduct stock for each ingredient in the recipes
        for (const orderItem of order.items) {
            for (const ingredient of orderItem.recipe.items) {
                const quantityUsed = ingredient.quantity * orderItem.quantity;
                // Create stock transaction
                await prisma_1.prisma.stockTransaction.create({
                    data: {
                        productId: ingredient.productId,
                        type: 'out',
                        quantity: quantityUsed,
                        unit: ingredient.unit,
                        reason: `Sale: ${orderItem.recipe.name} x${orderItem.quantity} (Order ${order.orderNumber})`,
                        reference: order.orderNumber
                    }
                });
                // Update product stock
                const product = await prisma_1.prisma.product.findUnique({ where: { id: ingredient.productId } });
                if (product) {
                    const newStock = Math.max(0, product.currentStock - quantityUsed); // Prevent negative stock
                    await prisma_1.prisma.product.update({
                        where: { id: product.id },
                        data: {
                            currentStock: newStock,
                            lastUpdated: new Date()
                        }
                    });
                }
            }
        }
        // Create sale transaction
        const sale = await prisma_1.prisma.saleTransaction.create({
            data: {
                total: order.totalAmount,
                paymentMethod,
                orderId: order.id,
                orderNumber: order.orderNumber,
                waiterId: order.waiterId || undefined,
            }
        });
        // Update order status
        await prisma_1.prisma.order.update({
            where: { id: order.id },
            data: {
                status: 'billed',
                billedAt: new Date(),
                paymentMethod
            }
        });
        const fullSale = await prisma_1.prisma.saleTransaction.findUnique({
            where: { id: sale.id },
            include: {
                order: { include: { items: { include: { recipe: true } } } },
                waiter: true
            }
        });
        res.json(fullSale);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/sales/summary - Get sales summary
router.get('/summary', async (req, res, next) => {
    try {
        const { startDate, endDate } = req.query;
        const where = {};
        if (startDate || endDate) {
            where.timestamp = {};
            if (startDate)
                where.timestamp.gte = new Date(startDate);
            if (endDate)
                where.timestamp.lte = new Date(endDate);
        }
        const sales = await prisma_1.prisma.saleTransaction.findMany({ where });
        const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
        const totalTransactions = sales.length;
        const byPaymentMethod = sales.reduce((acc, s) => {
            acc[s.paymentMethod] = (acc[s.paymentMethod] || 0) + s.total;
            return acc;
        }, {});
        res.json({
            totalSales,
            totalTransactions,
            averageSale: totalTransactions > 0 ? totalSales / totalTransactions : 0,
            byPaymentMethod,
            period: {
                startDate: startDate || null,
                endDate: endDate || null
            }
        });
    }
    catch (e) {
        next(e);
    }
});
exports.default = router;
