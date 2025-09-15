"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../prisma");
const auth_1 = require("../middleware/auth");
const index_1 = require("../index");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
router.get('/', async (_req, res, next) => {
    try {
        res.json(await prisma_1.prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' } }));
    }
    catch (e) {
        next(e);
    }
});
router.post('/', async (req, res, next) => {
    try {
        const { items, tableNumber, orderNotes } = req.body;
        const waiter = req.user;
        if (!Array.isArray(items) || items.length === 0)
            return res.status(400).json({ error: 'No items' });
        // Derive pricing and station from recipe
        const recipeIds = items.map(i => i.recipeId);
        const recipes = await prisma_1.prisma.recipe.findMany({ where: { id: { in: recipeIds } }, include: { items: { include: { product: true } } } });
        const orderItemsData = items.map(({ recipeId, quantity, notes }) => {
            const recipe = recipes.find((r) => r.id === recipeId);
            const station = recipe.category === 'Drinks' ? 'bar' : 'kitchen';
            return {
                recipeId,
                quantity,
                unitPrice: recipe.salesPrice,
                station: station,
                status: 'pending',
                notes: notes || null
            };
        });
        const totalAmount = orderItemsData.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
        const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
        const order = await prisma_1.prisma.order.create({
            data: {
                orderNumber,
                waiterId: waiter?.id,
                waiterName: waiter?.name || '',
                tableNumber: tableNumber || null,
                totalAmount,
                status: 'pending',
                kitchenStatus: orderItemsData.some(i => i.station === 'kitchen') ? 'pending' : 'completed',
                barStatus: orderItemsData.some(i => i.station === 'bar') ? 'pending' : 'completed',
                notes: orderNotes || null,
            },
        });
        // Create order items separately
        const orderItems = await Promise.all(orderItemsData.map(itemData => prisma_1.prisma.orderItem.create({
            data: {
                orderId: order.id,
                recipeId: itemData.recipeId,
                quantity: itemData.quantity,
                unitPrice: itemData.unitPrice,
                station: itemData.station,
                status: 'pending',
                notes: itemData.notes || null,
            },
        })));
        // Notify stations
        if (order.kitchenStatus === 'pending')
            index_1.io.to('kitchen').emit('order:new', order);
        if (order.barStatus === 'pending')
            index_1.io.to('bar').emit('order:new', order);
        res.json({ ...order, items: orderItems });
    }
    catch (e) {
        next(e);
    }
});
// POST /api/orders/:id/accept - Accept order (kitchen/bar only)
router.post('/:id/accept', (0, auth_1.requireRole)(['kitchen', 'bar']), async (req, res, next) => {
    try {
        const station = req.body.station;
        const user = req.user;
        if (!station || !['kitchen', 'bar'].includes(station)) {
            return res.status(400).json({ error: 'Invalid station' });
        }
        const order = await prisma_1.prisma.order.findUnique({
            where: { id: req.params.id },
            include: { items: true }
        });
        if (!order)
            return res.status(404).json({ error: 'Order not found' });
        const updatedOrder = await prisma_1.prisma.order.update({
            where: { id: req.params.id },
            data: {
                [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: 'accepted',
                acceptedAt: new Date()
            },
            include: { items: true },
        });
        // Check if both stations have accepted
        const bothAccepted = updatedOrder.kitchenStatus === 'accepted' && updatedOrder.barStatus === 'accepted';
        if (bothAccepted) {
            await prisma_1.prisma.order.update({
                where: { id: order.id },
                data: { status: 'accepted' }
            });
        }
        // Notify waiter
        index_1.io.to('waiter').emit('order:accepted', { ...updatedOrder, status: bothAccepted ? 'accepted' : updatedOrder.status });
        res.json(updatedOrder);
    }
    catch (e) {
        next(e);
    }
});
// POST /api/orders/:id/complete - Complete order (kitchen/bar only)
router.post('/:id/complete', (0, auth_1.requireRole)(['kitchen', 'bar']), async (req, res, next) => {
    try {
        const station = req.body.station;
        if (!station || !['kitchen', 'bar'].includes(station)) {
            return res.status(400).json({ error: 'Invalid station' });
        }
        const order = await prisma_1.prisma.order.findUnique({
            where: { id: req.params.id },
            include: { items: true }
        });
        if (!order)
            return res.status(404).json({ error: 'Order not found' });
        const updatedOrder = await prisma_1.prisma.order.update({
            where: { id: req.params.id },
            data: {
                [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: 'completed',
                completedAt: new Date()
            },
            include: { items: true },
        });
        // Check if both stations have completed
        const bothCompleted = updatedOrder.kitchenStatus === 'completed' && updatedOrder.barStatus === 'completed';
        if (bothCompleted) {
            const readyOrder = await prisma_1.prisma.order.update({
                where: { id: order.id },
                data: { status: 'ready_for_billing' },
                include: { items: true }
            });
            // Notify cashier and waiter
            index_1.io.to('cashier').emit('order:ready', readyOrder);
            index_1.io.to('waiter').emit('order:ready', readyOrder);
            res.json(readyOrder);
        }
        else {
            res.json(updatedOrder);
        }
    }
    catch (e) {
        next(e);
    }
});
// GET /api/orders/station/:station - Get orders for specific station
router.get('/station/:station', (0, auth_1.requireRole)(['kitchen', 'bar']), async (req, res, next) => {
    try {
        const station = req.params.station;
        if (!['kitchen', 'bar'].includes(station)) {
            return res.status(400).json({ error: 'Invalid station' });
        }
        const orders = await prisma_1.prisma.order.findMany({
            where: {
                [station === 'kitchen' ? 'kitchenStatus' : 'barStatus']: {
                    in: ['pending', 'accepted', 'in_progress']
                }
            },
            include: {
                items: {
                    where: { station },
                    include: { recipe: true }
                }
            },
            orderBy: { createdAt: 'asc' }
        });
        res.json(orders);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/orders/ready - Get orders ready for billing (cashier only)
router.get('/ready', (0, auth_1.requireRole)(['cashier']), async (req, res, next) => {
    try {
        const orders = await prisma_1.prisma.order.findMany({
            where: { status: 'ready_for_billing' },
            include: {
                items: { include: { recipe: true } },
                waiter: true
            },
            orderBy: { completedAt: 'asc' }
        });
        res.json(orders);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/orders/active - Get active orders (waiter only)
router.get('/active', (0, auth_1.requireRole)(['waiter']), async (req, res, next) => {
    try {
        const orders = await prisma_1.prisma.order.findMany({
            where: {
                status: { in: ['pending', 'accepted', 'in_progress', 'ready_for_billing'] }
            },
            include: {
                items: { include: { recipe: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    }
    catch (e) {
        next(e);
    }
});
exports.default = router;
