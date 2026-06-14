import WebSocketClass from '../socket/socket';

let _wsManager: WebSocketClass;

export const setWsManager = (ws: WebSocketClass) => {
    _wsManager = ws;
}

export const getWsManager = () => _wsManager;