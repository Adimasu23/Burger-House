import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect() {
    if (this.socket?.connected) return;

    this.socket = io('http://localhost:4001', {
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
      this.joinRoleRoom();
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    // Set up existing listeners
    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach(callback => {
        this.socket?.on(event, callback);
      });
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoleRoom() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (user.role && this.socket) {
      this.socket.emit('join-role', user.role);
      console.log(`Joined ${user.role} room`);
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: Function) {
    if (callback) {
      const callbacks = this.listeners.get(event) || [];
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
      if (this.socket) {
        this.socket.off(event, callback);
      }
    } else {
      this.listeners.delete(event);
      if (this.socket) {
        this.socket.off(event);
      }
    }
  }

  emit(event: string, data?: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Order events
  onNewOrder(callback: (order: any) => void) {
    this.on('order:new', callback);
  }

  onOrderAccepted(callback: (order: any) => void) {
    this.on('order:accepted', callback);
  }

  onOrderCompleted(callback: (order: any) => void) {
    this.on('order:completed', callback);
  }

  onOrderReady(callback: (order: any) => void) {
    this.on('order:ready', callback);
  }

  onOrderBilled(callback: (order: any) => void) {
    this.on('order:billed', callback);
  }

  // Stock events
  onStockUpdate(callback: (product: any) => void) {
    this.on('stock:update', callback);
  }

  onLowStock(callback: (products: any[]) => void) {
    this.on('stock:low', callback);
  }

  // Sales events
  onSaleProcessed(callback: (sale: any) => void) {
    this.on('sale:processed', callback);
  }

  // Notification events
  onNotification(callback: (notification: any) => void) {
    this.on('notification', callback);
  }
}

export const socketService = new SocketService();
export default socketService;
