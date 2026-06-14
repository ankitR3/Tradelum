import { OrderBook } from '../orderbook/OrderBook';
import { Order, Side } from '../types/order.types';
import { TRADES } from '../store/trades.store';
import { Trade } from '../types/trade.types';
import WebSocketClass from '../socket/socket';
import { MessageType } from '../socket/socket.types';
import { PriceLevel } from '../orderbook/PriceLevel';

export class MatchingEngine {
    constructor(
        private readonly orderBook: OrderBook,
        private wsManager: WebSocketClass
    ) {}

    private getRemainingQty(order: Order) {
        return (
            order.qty - order.filledQty
        );
    }

    placeOrder(order: Order) {
        if (order.type === 'LIMIT') {
            this.executeLimitOrder(order);
            return;
        } else {
            this.executeMarketOrder(order);
        }
    }

    private createTrade(
        order: Order,
        makerOrder: Order,
        tradePrice: number,
        tradeQty: number
    ): Trade {
        return {
            id: crypto.randomUUID(),
            symbol: order.symbol,
            makerOrderId: makerOrder.id,
            takerOrderId: order.id,
            price: tradePrice,
            qty: tradeQty,
            createdAt: Date.now()
        };
    }

    private updateOrderStatus(order: Order) {
        if (order.filledQty === order.qty) {
            order.status = 'FILLED';
        } else if (order.filledQty > 0) {
            order.status = 'PARTIALLY_FILLED';
        }
        order.updatedAt = Date.now();
    }

    private publishTrade(trade: Trade, takerSide: Side) {
        this.wsManager.broadcastToMarket(
            trade.symbol,
            {
                type: MessageType.TRADE_CREATED,
                payload: {
                    tradeId: trade.id,
                    symbol: trade.symbol,
                    price: trade.price,
                    qty: trade.qty,
                    buyerOrderId: takerSide === 'BUY' ? trade.takerOrderId : trade.makerOrderId,
                    sellerOrderId: takerSide === 'SELL' ? trade.takerOrderId : trade.makerOrderId,
                    createdAt: trade.createdAt
                }
            }
        );
    }

    private publishDepthUpdate(
        symbol: string,
        side: Side,
        price: number,
        qty: number
    ) {
        this.wsManager.broadcastToMarket(
            symbol,
            {
                type: MessageType.DEPTH_UPDATED,
                payload: {
                    symbol,
                    side,
                    price,
                    qty
                }
            }
        );
    }

    private fillAgainstLevel(order: Order, level: PriceLevel, levelSide: Side) {
        let filled = 0;

        while(order.filledQty < order.qty && level.orders.length > 0) {
            const makerOrder = level.orders[0];
            if (!makerOrder) {
                this.orderBook.removePriceLevel(levelSide, level.price);
                break;
            }

            if (makerOrder.status === 'CANCELLED' || makerOrder.status === 'FILLED') {
                level.orders.shift();
                continue;
            }

            const tradeQty = Math.min(
                order.qty - order.filledQty,
                makerOrder.qty - makerOrder.filledQty
            );

            const trade = this.createTrade(order, makerOrder, level.price, tradeQty);
            TRADES.push(trade);
            this.publishTrade(trade, order.side);

            makerOrder.filledQty += tradeQty;
            order.filledQty += tradeQty;
            makerOrder.updatedAt = order.updatedAt = Date.now();
            level.totalQty -= tradeQty;
            filled += tradeQty;

            this.publishDepthUpdate(order.symbol, levelSide, level.price, level.totalQty);

            if (makerOrder.filledQty === makerOrder.qty) {
                makerOrder.status = 'FILLED';
                level.orders.shift();
            } else {
                makerOrder.status = 'PARTIALLY_FILLED';
            }

            if (level.orders.length === 0) {
                this.publishDepthUpdate(order.symbol, levelSide, level.price, 0);
                this.orderBook.removePriceLevel(levelSide, level.price);
            }
        }

        return filled;
    }

    executeLimitOrder(order: Order) {
        let remainingQty = this.getRemainingQty(order);
        if (order.side === 'BUY') {
            while (remainingQty > 0) {
               const bestAsk = this.orderBook.getBestAsk();
               if (!bestAsk) break;
               if (bestAsk.price > order.price!) break;
               
               remainingQty -= this.fillAgainstLevel(order, bestAsk, 'SELL');
            }

            this.updateOrderStatus(order);

            if (remainingQty > 0) {
                this.orderBook.addOrder(order);

                const level = this.orderBook.getPriceLevel(
                    order.side,
                    order.price!
                );

                this.publishDepthUpdate(
                    order.symbol,
                    order.side,
                    order.price!,
                    level!.totalQty
                );
            }
        } else {
            while (remainingQty > 0) {
               const bestBid = this.orderBook.getBestBid();
               if (!bestBid) break;
               if (order.price! > bestBid.price) break;
               
               remainingQty -= this.fillAgainstLevel(order, bestBid, 'BUY');
            }

            this.updateOrderStatus(order);

            if (remainingQty > 0) {
                this.orderBook.addOrder(order);

                const level = this.orderBook.getPriceLevel(
                    order.side,
                    order.price!
                );

                this.publishDepthUpdate(
                    order.symbol,
                    order.side,
                    order.price!,
                    level!.totalQty
                );
            }
        }
    }

    executeMarketOrder(order: Order) {
        if (order.side === 'BUY') {
            while (order.filledQty < order.qty) {
                const bestAsk = this.orderBook.getBestAsk();
                if (!bestAsk) break;
                this.fillAgainstLevel(order, bestAsk, 'SELL');
            }

            this.updateOrderStatus(order);
            if (order.filledQty === 0) {
                order.status = 'CANCELLED';
            }
        } else {
            while (order.filledQty < order.qty) {
                const bestbid = this.orderBook.getBestBid();
                if (!bestbid) break;
                this.fillAgainstLevel(order, bestbid, 'BUY');
            }

            this.updateOrderStatus(order);
            if (order.filledQty === 0) {
                order.status = 'CANCELLED';
            }
        }
    }
}