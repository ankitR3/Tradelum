import { MatchingEngine } from '../matching/MatchingEngine';
import { OrderBook } from '../orderbook/OrderBook';
import WebSocketClass from '../socket/socket';
import { TRADES } from '../store/trades.store';
import { Order } from '../types/order.types';

export class Market {
    readonly orderBook: OrderBook;
    readonly matchingEngine: MatchingEngine;

    constructor(
        public readonly symbol: string,
        private wsManager: WebSocketClass
    ) {
        this.orderBook = new OrderBook
        this.matchingEngine = new MatchingEngine(this.orderBook, this.wsManager);
    }

    placeOrder(order: Order) {
        this.matchingEngine.placeOrder(order);
    }

    cancelOrder(orderId: string) {
        this.orderBook.removeOrder(orderId);
    }

    getDepth() {
        return this.orderBook.getDepth();
    }

    getTrades() {
        return TRADES.filter(
            trade => trade.symbol === this.symbol
        );
    }

    getTicket() {
        const bestBid = this.orderBook.getBestBid();
        const bestAsk = this.orderBook.getBestAsk();

        return {
            symbol: this.symbol,
            bestBid: bestBid?.price,
            bestAsk: bestAsk?.price
        };
    }

    getOrder(orderId: string) {
        return this.orderBook.getOrder(orderId);
    }
}