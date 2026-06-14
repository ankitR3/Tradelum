export interface Trade {
    id: string;
    price: number;
    qty: number;
    symbol: string;
    makerOrderId: string;
    takerOrderId: string;
    createdAt: number;
}