"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = __importDefault(require("@prisma/client"));
const { PrismaClient } = client_1.default;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new PrismaClient();
async function main() {
    // Users
    const users = [
        { name: 'Alice Johnson', email: 'alice@burgerhouse.com', role: 'waiter', password: 'waiter123' },
        { name: 'Charlie Brown', email: 'charlie@burgerhouse.com', role: 'kitchen', password: 'kitchen123' },
        { name: 'Eva Martinez', email: 'eva@burgerhouse.com', role: 'bar', password: 'bar123' },
        { name: 'Frank Davis', email: 'frank@burgerhouse.com', role: 'cashier', password: 'cashier123' },
        { name: 'Manager Admin', email: 'admin@burgerhouse.com', role: 'manager', password: 'admin123' },
    ];
    for (const u of users) {
        const hash = await bcryptjs_1.default.hash(u.password, 10);
        await prisma.user.upsert({ where: { email: u.email }, update: {}, create: { name: u.name, email: u.email, role: u.role, isActive: true, password: hash } });
    }
    // Minimal products for demo
    const pBeef = await prisma.product.upsert({ where: { name: 'Beef' }, update: {}, create: { name: 'Beef', nameAm: 'የበሬ ሥጋ', type: 'Ingredient', unit: 'kg', costPrice: 800, salesPrice: 0, supplier: 'Fresh Meat Supplier', category: 'Meat', currentStock: 25, minStock: 5 } });
    const pBun = await prisma.product.upsert({ where: { name: 'Burger Bun' }, update: {}, create: { name: 'Burger Bun', nameAm: 'የበርገር ዳቦ', type: 'Ingredient', unit: 'pcs', costPrice: 15, salesPrice: 0, supplier: 'Bakery', category: 'Packaging', currentStock: 200, minStock: 50 } });
    const pCheese = await prisma.product.upsert({ where: { name: 'Cheese Slice' }, update: {}, create: { name: 'Cheese Slice', nameAm: 'አይብ ቁርጥራጭ', type: 'Ingredient', unit: 'pcs', costPrice: 25, salesPrice: 0, supplier: 'Dairy', category: 'Dairy', currentStock: 150, minStock: 30 } });
    const pCola = await prisma.product.upsert({ where: { name: 'Cola 500ml' }, update: {}, create: { name: 'Cola 500ml', nameAm: 'ኮላ 500ml', type: 'Drink', unit: 'bottle', costPrice: 25, salesPrice: 60, supplier: 'Beverage', category: 'Beverages', currentStock: 120, minStock: 24 } });
    // Recipe Cheeseburger
    const rCheese = await prisma.recipe.upsert({ where: { name: 'Cheeseburger' }, update: {}, create: { name: 'Cheeseburger', nameAm: 'ቺዝ በርገር', category: 'Burgers', salesPrice: 250, costPrice: 0 } });
    await prisma.recipeItem.deleteMany({ where: { recipeId: rCheese.id } });
    await prisma.recipeItem.createMany({ data: [
            { recipeId: rCheese.id, productId: pBun.id, quantity: 1, unit: 'pcs' },
            { recipeId: rCheese.id, productId: pBeef.id, quantity: 0.15, unit: 'kg' },
            { recipeId: rCheese.id, productId: pCheese.id, quantity: 1, unit: 'pcs' },
        ] });
    console.log('Seed complete');
}
main().finally(() => prisma.$disconnect());
