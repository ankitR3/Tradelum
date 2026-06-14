import express from 'express';
import http from 'http';
import WebSocketClass from './socket/socket';
import { marketManager } from './store/marketManager.store';
import { setWsManager } from './store/wsManager.store';
import orderRoutes from './routes/order.routes';
import marketRoutes from './routes/market.routes';
import adminRoutes from './routes/admin.routes';
import { startConsumer } from './kafka/consumer';

const app = express();
app.use(express.json());

const server = http.createServer(app);
const wsManager = new WebSocketClass(server, marketManager);
setWsManager(wsManager);
marketManager.init(wsManager, []);
startConsumer().catch(console.error);

app.use('/api/v1', orderRoutes);
app.use('/api/v1', marketRoutes);
app.use('/api/v1', adminRoutes);

const PORT = process.env.PORT;

server.listen(PORT, () => {
    console.log(`Engine running on port ${PORT}`);
});