import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// GET /api/products - Get all products
router.get('/', async (_req, res, next) => {
  try { 
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(products); 
  } catch (e) { next(e); }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res, next) => {
  try { 
    const product = await prisma.product.findUnique({ 
      where: { id: req.params.id },
      include: { stockTxns: { orderBy: { timestamp: 'desc' }, take: 10 } }
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product); 
  } catch (e) { next(e); }
});

// POST /api/products - Create new product (manager only)
router.post('/', requireRole(['manager']), async (req, res, next) => {
  try { 
    const { name, nameAm, type, unit, costPrice, salesPrice, supplier, category, currentStock, minStock } = req.body;
    
    if (!name || !type || !unit || costPrice === undefined || salesPrice === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const product = await prisma.product.create({ 
      data: {
        name,
        nameAm: nameAm || name,
        type,
        unit,
        costPrice: parseFloat(costPrice),
        salesPrice: parseFloat(salesPrice),
        supplier: supplier || 'Unknown',
        category: category || 'General',
        currentStock: parseFloat(currentStock) || 0,
        minStock: parseFloat(minStock) || 0,
      }
    });
    res.json(product); 
  } catch (e) { next(e); }
});

// PUT /api/products/:id - Update product (manager only)
router.put('/:id', requireRole(['manager']), async (req, res, next) => {
  try { 
    const { name, nameAm, type, unit, costPrice, salesPrice, supplier, category, currentStock, minStock } = req.body;
    
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (nameAm !== undefined) updateData.nameAm = nameAm;
    if (type !== undefined) updateData.type = type;
    if (unit !== undefined) updateData.unit = unit;
    if (costPrice !== undefined) updateData.costPrice = parseFloat(costPrice);
    if (salesPrice !== undefined) updateData.salesPrice = parseFloat(salesPrice);
    if (supplier !== undefined) updateData.supplier = supplier;
    if (category !== undefined) updateData.category = category;
    if (currentStock !== undefined) updateData.currentStock = parseFloat(currentStock);
    if (minStock !== undefined) updateData.minStock = parseFloat(minStock);

    const product = await prisma.product.update({ 
      where: { id: req.params.id }, 
      data: updateData 
    });
    res.json(product); 
  } catch (e) { next(e); }
});

// DELETE /api/products/:id - Delete product (manager only)
router.delete('/:id', requireRole(['manager']), async (req, res, next) => {
  try { 
    await prisma.product.delete({ where: { id: req.params.id } }); 
    res.json({ ok: true }); 
  } catch (e) { next(e); }
});

export default router;


