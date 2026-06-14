import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function getOrderController(req: Request, res: Response) {
    try {
        const { symbol, orderId } = req.params as { symbol: string; orderId: string };
        const market = marketManager.getMarket(symbol);
        if (!market) {
            return res.status(404).json({
                error: 'Market not found'
            });
        }
        const order = market.getOrder(orderId);
        if (!order) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }
        res.json(order);
    } catch (err) {
        console.log('get-order error: ', err);
        return res.status(500).json({
            message: 'error while getting order'
        });
    }
};