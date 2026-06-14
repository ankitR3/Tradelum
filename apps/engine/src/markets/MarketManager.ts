import WebSocketClass from '../socket/socket';
import { Market } from './Market';

export class MarketManager {
    private markets = new Map<string, Market>();

    init(wsManager: WebSocketClass, symbols: string[]) {
        for (const symbol of symbols) {
            this.createMarket(symbol, wsManager);
        }
    }

    createMarket(symbol: string, wsmanager: WebSocketClass) {
        if (this.markets.has(symbol)) return;
        const market = new Market(symbol, wsmanager);
        this.markets.set(symbol, market);
    }

    getMarket(symbol: string) {
        return this.markets.get(symbol);
    }

    getMarkets() {
        return Array.from(this.markets.keys());
    }
}