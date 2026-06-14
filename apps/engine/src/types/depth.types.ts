export type DepthLevel = {
    price: number;
    quantity: number;
};

export type OrderBookDepth = {
    bids: DepthLevel[];
    asks: DepthLevel[];
};