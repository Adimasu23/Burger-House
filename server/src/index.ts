import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { config } from './config';
import jwt from 'jsonwebtoken';

const app = createApp();
const server = http.createServer(app);

export const io = new Server(server, {
  cors: { origin: config.clientOrigin, methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(); // allow anonymous but with no role rooms
    const payload = jwt.verify(token, config.jwtSecret) as { id: string; role: string };
    (socket as any).user = payload;
    next();
  } catch (e) {
    next();
  }
});

io.on('connection', (socket) => {
  const user = (socket as any).user as { id: string; role: string } | undefined;
  if (user?.role) {
    socket.join(user.role); // role room
    socket.join(`user:${user.id}`); // personal room
  }
});

server.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});


