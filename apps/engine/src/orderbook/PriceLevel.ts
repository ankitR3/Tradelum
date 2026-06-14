import { Order } from '../types/order.types';

export class PriceLevel {
    constructor(
        public readonly price: number
    ) {}

    public orders: Order[] = [];
    public totalQty = 0;
}