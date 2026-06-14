import { Side } from '../types/order.types';

export enum MessageType {
    SUBSCRIBE = 'SUBSCRIBE',
    UNSUBSCRIBE = 'UNSUBSCRIBE',
    TRADE_CREATED = 'TRADE_CREATED',
    DEPTH_SNAPSHOT = 'DEPTH_SNAPSHOT',
    DEPTH_UPDATED = 'DEPTH_UPDATED',
    ORDER_CREATED = 'ORDER_CREATED',
    ORDER_CANCELLED = 'ORDER_CANCELLED',
    BALANCE_UPDATED = 'BALANCE_UPDATED'
}

export interface Subscribe {
    symbol: string;
}

export interface TradeCreated {
    tradeId: string;
    symbol: string;
    price: number;
    qty: number;
    buyerOrderId: string;
    sellerOrderId: string;
    createdAt: number;
}

export interface DepthLevel {
    price: number;
    qty: number;
}

export interface DepthUpdated {
    symbol: string;
    side: Side;
    price: number;
    qty: number;
}


export interface DepthSnapshot {
    symbol: string;
    bids: DepthLevel[];
    asks: DepthLevel[];
}

export interface OrderCreated {
    orderId: string;
    userId: string;
    symbol: string;
    side: Side
    price?: number;
    qty: number;
}

export interface OrderCancelled {
    orderId: string;
    userId: string;
    symbol: string;
}

export interface BalanceUpdated {
    userId: string;
    asset: string;
    available: number;
    locked: number;
}

export type SocketType =
    | {
        type: MessageType.SUBSCRIBE;
        payload: Subscribe;
    }
    | {
        type: MessageType.UNSUBSCRIBE;
        payload: Subscribe;
    }
    | {
        type: MessageType.TRADE_CREATED;
        payload: TradeCreated;
    }
    | {
        type: MessageType.DEPTH_SNAPSHOT;
        payload: DepthSnapshot;
    }
    | {
        type: MessageType.DEPTH_UPDATED;
        payload: DepthUpdated;
    }
    | {
        type: MessageType.ORDER_CREATED;
        payload: OrderCreated;
    }
    | {
        type: MessageType.ORDER_CANCELLED;
        payload: OrderCancelled;
    }
    | {
        type: MessageType.BALANCE_UPDATED;
        payload: BalanceUpdated;
    }