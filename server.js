const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

console.log('WebSocket server berjalan di port 8080');

// Simpan semua client yang terhubung
const clients = new Set();

wss.on('connection', (ws) => {
    console.log('Client baru terhubung');
    clients.add(ws);

    // Kirim pesan selamat datang
    ws.send(JSON.stringify({
        type: 'connected',
        message: 'Terhubung ke Campven WebSocket Server'
    }));

    // Handler pesan dari client
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            console.log('Pesan diterima:', message);

            // Broadcast ke semua client
            broadcast(message, ws);
        } catch (e) {
            console.error('Error parsing message:', e);
        }
    });

    // Handler saat client disconnect
    ws.on('close', () => {
        console.log('Client disconnect');
        clients.delete(ws);
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        clients.delete(ws);
    });
});

// Broadcast ke semua client kecuali pengirim
function broadcast(message, sender) {
    clients.forEach((client) => {
        if (client !== sender && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}