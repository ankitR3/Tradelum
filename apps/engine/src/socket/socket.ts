import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import { Server as HTTPServer } from 'http';
import { MessageType, SocketType } from './socket.types';
import { MarketManager } from '../markets/MarketManager';

class WebSocketClass {
    private wss: WebSocketServer;
    private wsConnection: Map<string, Set<WebSocket>>;

    constructor(server: HTTPServer, private readonly marketManager: MarketManager) {
        this.wss = new WebSocketServer({ server });
        this.wsConnection = new Map();
        this.init();
    }

    private init() {
        this.wss.on('connection', (socket) => {
            socket.on('message', (message) => {
                this.handleMessage(message.toString(), socket);
            });
            socket.on('close', () => {
                this.cleanupSocket(socket);
            });
        });
    }

    private handleMessage(message: string, socket: WebSocket) {
        try {
            const socketMessage: SocketType = JSON.parse(message);

            switch(socketMessage.type) {
                case MessageType.SUBSCRIBE:
                    return this.handleSubscribe(socketMessage, socket);

                case MessageType.UNSUBSCRIBE:
                    return this.handleUnsubscribe(socketMessage, socket);
            }
        } catch (err) {
            console.log('Failed to parse message: ', err);
        }
    }

    private handleSubscribe(
        subscribe: Extract<SocketType, { type: MessageType.SUBSCRIBE }>,
        socket: WebSocket
    ) {
        try {
            const { symbol } = subscribe.payload;
            if (!symbol) {
                console.log('symbol not found');
                return;
            }

            if (!this.wsConnection.has(symbol)) {
                this.wsConnection.set(symbol, new Set<WebSocket>());
            }
            this.wsConnection.get(symbol)?.add(socket);

            console.log(`Socket subscribe to ${symbol}`);

            socket.send(JSON.stringify({
                type: 'SUBSCRIBE',
                symbol,
                success: true
            }));

            const market = this.marketManager.getMarket(symbol);
            if (!market) {
                socket.send(JSON.stringify({
                    type: 'ERROR',
                    message: 'Market not found'
                }));
                return;
            }

            const snapshot = market.orderBook.getSnapshot(symbol);
            socket.send(JSON.stringify({
                type: MessageType.DEPTH_SNAPSHOT,
                payload: snapshot
            }));
        } catch (err) {
            console.log('subsribe error: ', err);
        }
    }

    private handleUnsubscribe(
        unsubscribe: Extract<SocketType, { type: MessageType.UNSUBSCRIBE }>,
        socket: WebSocket
    ) {
        try {
            const { symbol } = unsubscribe.payload;
            if(!symbol) {
                console.log('symbol not found');
                return;
            }

            const market = this.wsConnection.get(symbol);
            if (!market || !market.has(socket)) {
                console.log('not subscribed');
                return;
            }

            market.delete(socket);
            if (market.size === 0) {
                this.wsConnection.delete(symbol);
            }

            socket.send(
                JSON.stringify({
                    type: MessageType.UNSUBSCRIBE,
                    symbol,
                    success: true
                })
            );
        } catch (err) {
            console.log('unsubscribe error: ', err);
        }
    }

    private cleanupSocket(socket: WebSocket) {
        this.wsConnection.forEach((market, symbol) => {
            if (market.has(socket)) {
                market.delete(socket);
                if (market.size === 0) {
                    this.wsConnection.delete(symbol);
                }
            }
        });
    }

    public broadcastToMarket(symbol: string, message: SocketType) {
        const market = this.wsConnection.get(symbol);
        if (!market) return;

        const payload = JSON.stringify(message);
        market.forEach((socket) => {
            if (socket.readyState === WebSocket.OPEN) {
                socket.send(payload);
            }
        });
    }
}

export default WebSocketClass;