import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function getDepthController(req: Request, res: Response) {
    try {
        const { symbol } = req.params as { symbol: string };
        const market = marketManager.getMarket(symbol);
        if (!market) {
            return res.status(404).json({
                error: 'Market not found'
            });
        }

        res.json(market.getDepth());
    } catch (err) {
        console.log('get-depth error: ', err);
        return res.status(500).json({
            message: 'error while getting depth'
        });
    }
}