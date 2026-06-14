// A trading pair -> market
// Asset A / Asset B -> What are you buying? / What are you paying with?
export interface Market {
    symbol: string;
    baseAsset: string;
    quoteAsset: string;
    tickSize: number;
    minOrderPrice: number;
    isActive: boolean;
    createdAt: number;
    updatedAt: number;
}