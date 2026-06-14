import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function placeOrderController(req: Request, res: Response) {
    try {
        const order = req.body;
        const market = marketManager.getMarket(order.symbol);
        if (!market) {
            return res.status(404).json({
                error: 'Market not found'
            });
        }
        market.placeOrder(order);
        res.json({
            success: true,
            order
        });
    } catch (err) {
        console.log('place order error: ', err);
        return res.status(500).json({
            message: 'Error while placing order'
        });
    }
};