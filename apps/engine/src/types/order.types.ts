// a user's request to buy or sell -> order
export type Side = 'BUY' | 'SELL';

export type OrderType = 'LIMIT' | 'MARKET';

export type OrderStatus = 
    | 'OPEN'
    | 'PARTIALLY_FILLED'
    | 'FILLED'
    | 'CANCELLED'
    | 'EXPIRED';

export interface Order {
    id: string;
    userId: string;
    symbol: string;
    side: Side;
    type: OrderType;
    price?: number;
    qty: number;
    filledQty: number;
    status: OrderStatus;
    createdAt: number;
    updatedAt: number;
    clientOrderId?: string;
}