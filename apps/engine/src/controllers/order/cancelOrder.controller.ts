import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function cancelOrderController(req: Request, res: Response) {
    try {
        const { orderId } = req.params as { orderId: string};
        const { symbol } = req.body;
        const market = marketManager.getMarket(symbol);
        if (!market) {
            return res.status(404).json({
                error: 'Market not found'
            });
        }
        market.cancelOrder(orderId);
        res.json({
            success: true
        });
    } catch (err) {
        console.log('cancel order error: ', err);
        return res.status(500).json({
            message: 'error while cancelling the order'
        });
    }
}