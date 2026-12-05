const mineflayer = require('mineflayer');
const express = require('express');

// Railway को ज़िंदा रखने के लिए छोटा वेब सर्वर
const app = express();
const PORT = process.env.PORT || 3000;
let botStatus = 'Starting...';

app.get('/', (req, res) => {
  res.send(`<h1>AFK Bot Status: ${botStatus}</h1>`);
});

app.listen(PORT, () => {
  console.log(`[Web] Status server running on port ${PORT}`);
});

// सर्वर की जानकारी (Railway Variables से या डिफ़ॉल्ट)
const config = {
  host: process.env.SERVER_IP || 'G1MplzKaiderSMP.aternos.me',
  port: parseInt(process.env.SERVER_PORT) || 24480,
  username: process.env.BOT_USERNAME || 'KaiderAFKBot',
  version: process.env.MC_VERSION || '1.21.1', // ViaBackwards के साथ सबसे स्थिर वर्ज़न
  auth: 'offline' // Cracked सर्वर के लिए
};

let afkInterval = null;

function createBot() {
  console.log(`[Bot] Connecting to ${config.host}:${config.port} as ${config.username} (v${config.version})...`);
  botStatus = 'Connecting...';

  const bot = mineflayer.createBot({
    host: config.host,
    port: config.port,
    username: config.username,
    version: config.version,
    auth: config.auth,
    checkTimeoutInterval: 60000 // Aternos के धीमे लोडिंग के लिए 60 सेकंड का समय
  });

  bot.once('spawn', () => {
    console.log('[Bot] Successfully spawned in the server!');
    botStatus = 'Online & Spawned';

    // Anti-AFK: हर 15 सेकंड में थोड़ा हिलना और कूदना
    afkInterval = setInterval(() => {
      if (!bot.entity) return;
      bot.setControlState('jump', true);
      setTimeout(() => bot.setControlState('jump', false), 500);
      
      const yaw = Math.random() * Math.PI * 2;
      bot.look(yaw, 0, true);
    }, 15000);
  });

  bot.on('kicked', (reason) => {
    console.log('[Bot] Kicked from server:', reason);
    botStatus = `Kicked: ${reason}`;
  });

  bot.on('error', (err) => {
    console.log('[Bot] Error:', err.message);
    botStatus = `Error: ${err.message}`;
  });

  bot.on('end', () => {
    console.log('[Bot] Disconnected. Reconnecting in 10 seconds...');
    botStatus = 'Reconnecting in 10s...';
    if (afkInterval) clearInterval(afkInterval);
    setTimeout(createBot, 10000);
  });
}

createBot();
