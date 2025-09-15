"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../prisma");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.requireAuth);
// GET /api/recipes - Get all recipes with items
router.get('/', async (_req, res, next) => {
    try {
        const recipes = await prisma_1.prisma.recipe.findMany({
            include: {
                items: {
                    include: { product: true },
                    orderBy: { product: { name: 'asc' } }
                }
            },
            orderBy: { name: 'asc' }
        });
        res.json(recipes);
    }
    catch (e) {
        next(e);
    }
});
// GET /api/recipes/:id - Get single recipe
router.get('/:id', async (req, res, next) => {
    try {
        const recipe = await prisma_1.prisma.recipe.findUnique({
            where: { id: req.params.id },
            include: {
                items: {
                    include: { product: true },
                    orderBy: { product: { name: 'asc' } }
                }
            }
        });
        if (!recipe)
            return res.status(404).json({ error: 'Recipe not found' });
        res.json(recipe);
    }
    catch (e) {
        next(e);
    }
});
// POST /api/recipes - Create new recipe (manager only)
router.post('/', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { name, nameAm, salesPrice, costPrice, category, items } = req.body;
        if (!name || !salesPrice || !category) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const recipe = await prisma_1.prisma.recipe.create({
            data: {
                name,
                nameAm: nameAm || name,
                salesPrice: parseFloat(salesPrice),
                costPrice: parseFloat(costPrice) || 0,
                category
            }
        });
        if (Array.isArray(items) && items.length) {
            await prisma_1.prisma.recipeItem.createMany({
                data: items.map((i) => ({
                    recipeId: recipe.id,
                    productId: i.productId,
                    quantity: parseFloat(i.quantity),
                    unit: i.unit || 'pcs'
                }))
            });
        }
        const fullRecipe = await prisma_1.prisma.recipe.findUnique({
            where: { id: recipe.id },
            include: {
                items: {
                    include: { product: true },
                    orderBy: { product: { name: 'asc' } }
                }
            }
        });
        res.json(fullRecipe);
    }
    catch (e) {
        next(e);
    }
});
// PUT /api/recipes/:id - Update recipe (manager only)
router.put('/:id', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        const { name, nameAm, salesPrice, costPrice, category, items } = req.body;
        const updateData = {};
        if (name !== undefined)
            updateData.name = name;
        if (nameAm !== undefined)
            updateData.nameAm = nameAm;
        if (salesPrice !== undefined)
            updateData.salesPrice = parseFloat(salesPrice);
        if (costPrice !== undefined)
            updateData.costPrice = parseFloat(costPrice);
        if (category !== undefined)
            updateData.category = category;
        const recipe = await prisma_1.prisma.recipe.update({
            where: { id: req.params.id },
            data: updateData
        });
        // Update recipe items if provided
        if (Array.isArray(items)) {
            // Delete existing items
            await prisma_1.prisma.recipeItem.deleteMany({ where: { recipeId: recipe.id } });
            // Create new items
            if (items.length > 0) {
                await prisma_1.prisma.recipeItem.createMany({
                    data: items.map((i) => ({
                        recipeId: recipe.id,
                        productId: i.productId,
                        quantity: parseFloat(i.quantity),
                        unit: i.unit || 'pcs'
                    }))
                });
            }
        }
        const fullRecipe = await prisma_1.prisma.recipe.findUnique({
            where: { id: recipe.id },
            include: {
                items: {
                    include: { product: true },
                    orderBy: { product: { name: 'asc' } }
                }
            }
        });
        res.json(fullRecipe);
    }
    catch (e) {
        next(e);
    }
});
// DELETE /api/recipes/:id - Delete recipe (manager only)
router.delete('/:id', (0, auth_1.requireRole)(['manager']), async (req, res, next) => {
    try {
        await prisma_1.prisma.recipe.delete({ where: { id: req.params.id } });
        res.json({ ok: true });
    }
    catch (e) {
        next(e);
    }
});
exports.default = router;
