import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';
import { getWsManager } from '../../store/wsManager.store';

export default function createMarketController(req: Request, res: Response) {
    try {
        const { symbol } = req.body as { symbol: string};
        if (!symbol) {
            return res.status(400).json({
                error: 'Symbol is required'
            });
        }
        const wsManager = getWsManager();
        marketManager.createMarket(symbol, wsManager);
        res.status(201).json({
            success: true,
            symbol
        })
    } catch (err) {
        console.log('create-market error: ', err);
        return res.status(500).json({
            message: 'error while creating market'
        });
    }
}