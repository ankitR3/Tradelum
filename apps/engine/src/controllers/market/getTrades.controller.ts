import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function getTradesController(req: Request, res: Response) {
    try {
        const { symbol } = req.params as { symbol: string };
        const market = marketManager.getMarket(symbol);
        if (!market) {
            return res.status(404).json({
                error: 'Market not found'
            });
        }
        res.json(market.getTrades());
    } catch (err) {
        console.log('get-trades error: ', err);
        return res.status(500).json({
            message: 'error while getting trades'
        });
    }
}