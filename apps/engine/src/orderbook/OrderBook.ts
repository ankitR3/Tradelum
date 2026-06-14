import BTree from 'sorted-btree';
import { PriceLevel } from './PriceLevel';
import { Order, Side } from '../types/order.types';

export class OrderBook {
    bids = new BTree<number, PriceLevel>();
    asks = new BTree<number, PriceLevel>();
    orderMap = new Map<string, Order>();

    addOrder(order: Order) {
        this.orderMap.set(order.id, order);
        const tree = order.side === 'BUY' ? this.bids : this.asks;
        let level = tree.get(order.price!);
        if (!level) {
            level = new PriceLevel(order.price!);
            tree.set(order.price!, level);
        }
        level.orders.push(order);
        level.totalQty += order.qty;
    }
    
    removeOrder(orderId: string) {
        const order = this.getOrder(orderId);
        if (!order) return;

        order.status = 'CANCELLED';
        order.updatedAt = Date.now();
    }

    getOrder(orderId: string) {
        return this.orderMap.get(orderId);
    }
    
    getBestBid(): PriceLevel | undefined {
        const price = this.bids.maxKey();
        if (price === undefined) {
            return undefined;
        }
        return this.bids.get(price);
    }
    
    getBestAsk(): PriceLevel | undefined {
        const price = this.asks.minKey();
        if (price === undefined) {
            return undefined;
        }
        return this.asks.get(price);
    }
    
    getPriceLevel(side: Side, price: number) {
        const tree = side === 'BUY' ? this.bids : this.asks;
        return tree.get(price);
    }
    
    removePriceLevel(side: Side, price: number) {
        const tree = side === 'BUY' ? this.bids : this.asks;
        tree.delete(price);
    }
    
    hasLiquidity(side: Side) {
        if (side === 'BUY') {
            return this.asks.size > 0;
        }
        return this.bids.size > 0;
    }

    getDepth() {
        const bids = Array.from(this.bids.entries())
            .map(([price, level]) => ({
                price,
                qty: level.totalQty
            }));

        const asks = Array.from(this.asks.entries())
            .map(([price, level]) => ({
                price,
                qty: level.totalQty
            }));

        return {
            bids,
            asks
        };
    }

    getSnapshot(symbol: string) {
        const { bids, asks } = this.getDepth();
        return { symbol, bids, asks };
    }
}