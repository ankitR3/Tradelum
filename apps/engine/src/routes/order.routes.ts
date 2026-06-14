import { Router } from 'express';
import placeOrderController from '../controllers/order/placeOrder.controller';
import cancelOrderController from '../controllers/order/cancelOrder.controller';
import getOrderController from '../controllers/order/getOrder.controller';

const router: Router = Router();

router.post('/order', placeOrderController);
router.delete('/order/:orderId', cancelOrderController);
router.get('/market/:symbol/order/:orderId', getOrderController);

export default router;