import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// GET /api/suppliers - Get all suppliers
router.get('/', async (_req, res, next) => {
  try { 
    const suppliers = await prisma.supplier.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(suppliers); 
  } catch (e) { next(e); }
});

// GET /api/suppliers/:id - Get single supplier
router.get('/:id', async (req, res, next) => {
  try { 
    const supplier = await prisma.supplier.findUnique({ 
      where: { id: req.params.id }
    });
    if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
    res.json(supplier); 
  } catch (e) { next(e); }
});

// POST /api/suppliers - Create new supplier (manager only)
router.post('/', requireRole(['manager']), async (req, res, next) => {
  try { 
    const { name, phone, email, suppliedProducts } = req.body;
    
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }

    const supplier = await prisma.supplier.create({ 
      data: {
        name,
        phone,
        email: email || null,
        suppliedProducts: Array.isArray(suppliedProducts) ? suppliedProducts : [],
        totalSpent: 0
      }
    });
    res.json(supplier); 
  } catch (e) { next(e); }
});

// PUT /api/suppliers/:id - Update supplier (manager only)
router.put('/:id', requireRole(['manager']), async (req, res, next) => {
  try { 
    const { name, phone, email, suppliedProducts, totalSpent } = req.body;
    
    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (suppliedProducts !== undefined) updateData.suppliedProducts = Array.isArray(suppliedProducts) ? suppliedProducts : [];
    if (totalSpent !== undefined) updateData.totalSpent = parseFloat(totalSpent);

    const supplier = await prisma.supplier.update({ 
      where: { id: req.params.id }, 
      data: updateData 
    });
    res.json(supplier); 
  } catch (e) { next(e); }
});

// DELETE /api/suppliers/:id - Delete supplier (manager only)
router.delete('/:id', requireRole(['manager']), async (req, res, next) => {
  try { 
    await prisma.supplier.delete({ where: { id: req.params.id } }); 
    res.json({ ok: true }); 
  } catch (e) { next(e); }
});

export default router;


