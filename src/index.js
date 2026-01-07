require('dotenv').config();
const BotClient = require('./core/Client');
const { token } = process.env;

const client = new BotClient();

// Anti-Crash System
process.on('unhandledRejection', (reason, p) => {
    console.error('[Anti-Crash] Unhandled Rejection/Catch');
    console.error(reason, p);
});

process.on('uncaughtException', (err, origin) => {
    console.error('[Anti-Crash] Uncaught Exception/Catch');
    console.error(err, origin);
});

process.on('uncaughtExceptionMonitor', (err, origin) => {
    console.error('[Anti-Crash] Uncaught Exception Monitor/Catch');
    console.error(err, origin);
});

// --- KEEP ALIVE FOR RENDER/HOSTING ---
const http = require('http');
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('LuxuryBot is Active & Listening!');
}).listen(port, () => console.log(`[Keep-Alive] Server listening on port ${port}`));
// ----------------------------------------

client.connect();
