"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const config_1 = require("./config");
const auth_1 = __importDefault(require("./routes/auth"));
const products_1 = __importDefault(require("./routes/products"));
const recipes_1 = __importDefault(require("./routes/recipes"));
const suppliers_1 = __importDefault(require("./routes/suppliers"));
const stock_1 = __importDefault(require("./routes/stock"));
const orders_1 = __importDefault(require("./routes/orders"));
const sales_1 = __importDefault(require("./routes/sales"));
const reports_1 = __importDefault(require("./routes/reports"));
const createApp = () => {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({ origin: config_1.config.clientOrigin, credentials: true }));
    app.use(express_1.default.json());
    app.get('/', (_req, res) => res.send('API is running. See /health'));
    app.get('/health', (_req, res) => res.json({ ok: true }));
    app.use('/api/auth', auth_1.default);
    app.use('/api/products', products_1.default);
    app.use('/api/recipes', recipes_1.default);
    app.use('/api/suppliers', suppliers_1.default);
    app.use('/api/stock', stock_1.default);
    app.use('/api/orders', orders_1.default);
    app.use('/api/sales', sales_1.default);
    app.use('/api/reports', reports_1.default);
    // Error handler
    app.use((err, _req, res, _next) => {
        console.error(err);
        res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
    });
    return app;
};
exports.createApp = createApp;
