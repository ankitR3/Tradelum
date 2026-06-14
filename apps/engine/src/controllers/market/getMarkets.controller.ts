import { Request, Response } from 'express';
import { marketManager } from '../../store/marketManager.store';

export default function getMarketsController(req: Request, res: Response) {
    try {
        res.json(marketManager.getMarkets());
    } catch (err) {
        console.log('get-markets error: ', err);
        return res.status(500).json({
            message: 'error while getting markets'
        });
    }
}