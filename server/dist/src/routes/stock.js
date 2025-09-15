"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
// GET /api/stock/transactions - Get all stock transactions
router.get('/transactions', async (req, res, next) => {
    try {
        const { productId, type, limit = '50' } = req.query;
        const where = {};
        if (productId)
            where.productId = productId;
        if (type)
            where.type = type;
        const transactions = await prisma_1.prisma.stockTransaction.findMany({
            where,
            include: { product: true },
            orderBy: { timestamp: 'desc' },
            take: parseInt(limit)
        });
        res.json(transactions);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/stock/transactions/:id - Get single transaction
router.get('/transactions/:id', async (req, res, next) => {
    try {
        const transaction = await prisma_1.prisma.stockTransaction.findUnique({
            where: { id: req.params.id },
            include: { product: true }
        });
        if (!transaction)
            return res.status(404).json({ error: 'Transaction not found' });
        res.json(transaction);
    }
    catch (e) {
        next(e);
    }
});
// POST /api/stock/transactions - Create stock transaction (manager/kitchen/bar only)
router.post('/transactions', (0, auth_1.requireRole)(['manager', 'kitchen', 'bar']), async (req, res, next) => {
    try {
        const { productId, type, quantity, unit, reason, cost, reference } = req.body;
        if (!productId || !type || !quantity || !reason) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        if (!['in', 'out', 'adjustment'].includes(type)) {
            return res.status(400).json({ error: 'Invalid transaction type' });
        }
        // Check if product exists
        const product = await prisma_1.prisma.product.findUnique({ where: { id: productId } });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        const tx = await prisma_1.prisma.stockTransaction.create({
            data: {
                productId,
                type,
                quantity: parseFloat(quantity),
                unit: unit || product.unit,
                reason,
                cost: cost ? parseFloat(cost) : null,
                reference: reference || null
            }
        });
        // Update product stock
        let newStock = product.currentStock;
        if (type === 'in') {
            newStock += parseFloat(quantity);
        }
        else if (type === 'out') {
            newStock -= parseFloat(quantity);
            if (newStock < 0)
                newStock = 0; // Prevent negative stock
        }
        else if (type === 'adjustment') {
            newStock = parseFloat(quantity); // Set to exact amount
        }
        await prisma_1.prisma.product.update({
            where: { id: product.id },
            data: {
                currentStock: newStock,
                lastUpdated: new Date()
            }
        });
        const updatedTx = await prisma_1.prisma.stockTransaction.findUnique({
            where: { id: tx.id },
            include: { product: true }
        });
        res.json(updatedTx);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/stock/low - Get low stock products
router.get('/low', async (_req, res, next) => {
    try {
        const products = await prisma_1.prisma.product.findMany({
            orderBy: { currentStock: 'asc' }
        });
        const lowStockProducts = products.filter(p => p.currentStock <= p.minStock);
        res.json(lowStockProducts);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/stock/summary - Get stock summary
router.get('/summary', async (_req, res, next) => {
    try {
        const products = await prisma_1.prisma.product.findMany();
        const totalProducts = products.length;
        const lowStockProducts = products.filter(p => p.currentStock <= p.minStock).length;
        const outOfStockProducts = products.filter(p => p.currentStock === 0).length;
        const totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
        res.json({
            totalProducts,
            lowStockProducts,
            outOfStockProducts,
            inStockProducts: totalProducts - outOfStockProducts,
            totalValue
        });
    }
    catch (e) {
        next(e);
    }
});
exports.default = router;
