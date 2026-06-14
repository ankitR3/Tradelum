import { Router } from 'express';
import createMarketController from '../controllers/admin/createMarket.controller';

const router: Router = Router();

router.post('/admin/market', createMarketController);

export default router;