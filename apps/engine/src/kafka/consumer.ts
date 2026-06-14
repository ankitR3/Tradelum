import { Kafka } from 'kafkajs';
import { marketManager } from '../store/marketManager.store';

const kafka = new Kafka({
    clientId: 'engine',
    brokers: ['localhost:9092']
});

const consumer = kafka.consumer({
    groupId: 'engine-group'
});

export const startConsumer = async () => {
    await consumer.connect();

    await consumer.subscribe({
        topic: 'order.place',
        fromBeginning: false
    });
    await consumer.subscribe({
        topic: 'order.cancel',
        fromBeginning: false
    });

    await consumer.run({
        eachMessage: async ({ topic, message }) => {
            const data = JSON.parse(message.value!.toString());

            if (topic === 'order.place') {
                const market = marketManager.getMarket(data.symbol);
                if (!market) return;
                market.placeOrder(data);
            }

            if (topic === 'order.cancel') {
                const market = marketManager.getMarket(data.symbol);
                if (!market) return;
                market.cancelOrder(data.orderId);
            }
        }
    });
};