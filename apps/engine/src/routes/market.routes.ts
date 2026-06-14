import { Router } from 'express';
import getMarketsController from '../controllers/market/getMarkets.controller';
import getDepthController from '../controllers/market/getDepth.controller';
import getTradesController from '../controllers/market/getTrades.controller';

const router: Router = Router();

router.get('/markets', getMarketsController);
router.get('/market/:symbol/depth', getDepthController);
router.get('/market/:symbol/trades', getTradesController);
router.get('/market/:symbol/ticker');

export default router;