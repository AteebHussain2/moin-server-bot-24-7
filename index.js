import mineflayer from 'mineflayer';
import express from 'express';

const app = express();
const port = 3000;

app.get('/', (req, res) => {
    res.sendFile('index.html', { root: './public' });
});

app.listen(port, () => {
    console.log(`Web server running on port ${port}`);
});

const config = {
    host: 'Tandooori_Gamer.aternos.me',
    port: 41020,
    username: 'FalanaG',
    version: '1.21.4',
    viewDistance: 'tiny' // Reduce bandwidth usage
};

let movementInterval;
const MOVE_RANGE = 5;

// Function to create and connect the bot
function createBot() {
    console.log('🤖 Creating bot...');
    console.log(`Connecting to ${config.host}:${config.port} as ${config.username}`);

    const bot = mineflayer.createBot({ ...config });

    bot.once('spawn', () => {
        console.log(`✅ Bot ${bot.username} has joined the server!`);
        console.log(`📍 Spawned at: ${bot.entity.position}`);

        bot.chat('Yo! I\'m here to explore and have fun!');

        setTimeout(() => {
            startMovingPattern(bot);
        }, 3000);
    });

    // Handle disconnection
    bot.on('end', (reason) => {
        console.log(`❌ Bot disconnected: ${reason || 'Unknown reason'}`);
        console.log('🔄 Attempting to reconnect in 10 seconds...');

        if (movementInterval) {
            clearInterval(movementInterval);
            movementInterval = null;
        }

        setTimeout(createBot, 10000);
    });

    bot.on('error', (err) => {
        console.log(`⚠️ Error: ${err.message}`);
    });

    bot.on('kicked', (reason) => {
        console.log(`👢 Bot was kicked: ${reason}`);
    });

    bot.on('message', (message) => {
        console.log(`📨 ${message}`);
    });

    bot.on('health', () => {
        if (bot.health < 10) {
            console.log('⚠️ Low health!');
            bot.chat('I need healing!');
        }
    });

    bot.on('death', () => {
        console.log('💀 Bot died! Respawning...');
        bot.chat('I died! 😵');
    });

    bot.on('chat', (username, message) => {
        if (username === bot.username) return;
        console.log(`💬 ${username}: ${message}`);

        // Simple commands
        if (message === '!help') {
            bot.chat('Commands: !pos, !stop, !start');
        } else if (message === '!pos') {
            const pos = bot.entity.position;
            bot.chat(`I'm at X:${Math.floor(pos.x)}, Y:${Math.floor(pos.y)}, Z:${Math.floor(pos.z)}`);
        } else if (message === '!stop') {
            stopMoving();
            bot.chat('Movement stopped!');
        } else if (message === '!start') {
            startMovingPattern(bot);
            bot.chat('Movement started!');
        }
    });

    return bot;
}

function startMovingPattern(bot) {
    console.log('🎮 Starting 5x5 movement pattern...');

    if (movementInterval) {
        clearInterval(movementInterval);
    }

    const startPos = bot.entity.position.clone();

    movementInterval = setInterval(() => {
        if (!bot.entity) return;

        try {
            const targetX = startPos.x + (Math.random() * MOVE_RANGE * 2 - MOVE_RANGE);
            const targetZ = startPos.z + (Math.random() * MOVE_RANGE * 2 - MOVE_RANGE);

            const dx = targetX - bot.entity.position.x;
            const dz = targetZ - bot.entity.position.z;
            const yaw = Math.atan2(-dx, -dz);
            const pitch = 0;

            bot.look(yaw, pitch, true);

            bot.setControlState('forward', true);

            if (Math.random() < 0.2) {
                bot.setControlState('jump', true);
                setTimeout(() => bot.setControlState('jump', false), 500);
            }

            setTimeout(() => {
                if (bot && bot.entity) {
                    bot.setControlState('forward', false);

                    bot.look(Math.random() * Math.PI * 2, Math.random() * 0.5 - 0.25);
                }
            }, 3000);

            console.log(`🚶 Moving to: X=${targetX.toFixed(1)}, Z=${targetZ.toFixed(1)}`);
        } catch (err) {
            console.log(`Movement error: ${err.message}`);
        }

    }, 8000);
}

function stopMoving() {
    if (movementInterval) {
        clearInterval(movementInterval);
        movementInterval = null;
        console.log('⏹️ Movement stopped');
    }
}

console.log('🚀 Minecraft Bot Starting...');
console.log(`Server: ${config.host}:${config.port}`);
console.log(`Username: ${config.username}`);

const bot = createBot();

process.on('SIGINT', () => {
    console.log('\n👋 Shutting down bot...');
    stopMoving();
    if (bot) bot.end();
    process.exit();
});

process.on('SIGTERM', () => {
    console.log('\n👋 Received SIGTERM, shutting down...');
    stopMoving();
    if (bot) bot.end();
    process.exit();
});