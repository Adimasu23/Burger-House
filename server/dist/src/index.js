"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const app_1 = require("./app");
const config_1 = require("./config");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app = (0, app_1.createApp)();
const server = http_1.default.createServer(app);
exports.io = new socket_io_1.Server(server, {
    cors: { origin: config_1.config.clientOrigin, methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});
exports.io.use((socket, next) => {
    try {
        const token = socket.handshake.auth?.token;
        if (!token)
            return next(); // allow anonymous but with no role rooms
        const payload = jsonwebtoken_1.default.verify(token, config_1.config.jwtSecret);
        socket.user = payload;
        next();
    }
    catch (e) {
        next();
    }
});
exports.io.on('connection', (socket) => {
    const user = socket.user;
    if (user?.role) {
        socket.join(user.role); // role room
        socket.join(`user:${user.id}`); // personal room
    }
});
server.listen(config_1.config.port, () => {
    console.log(`API listening on http://localhost:${config_1.config.port}`);
});
