const { ActivityType, Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        console.log(`✅ ${client.user.tag} is Online!`);

        // Register Commands
        await client.handler.registerSlashCommands();

        // 🟢 SMART RECOVERY: Check if Setup Channel Dashboards still exist
        try {
            const db = require('../../utils/db');
            const dashboard = require('../../utils/dashboard');

            // This is a simple file-based DB, so we iterate guilds. 
            // In a real DB, we would query. 
            // Since db.js is simple, we might need a method to get all data or just handle known guilds.
            // For now, let's assume we can't easily iterate without reading the file manually.
            const fs = require('fs');
            const path = require('path');
            const dataPath = path.join(__dirname, '../../../data', 'settings.json');

            if (fs.existsSync(dataPath)) {
                const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
                for (const [guildId, config] of Object.entries(data)) {
                    const guild = client.guilds.cache.get(guildId);
                    if (!guild) continue;

                    const channel = guild.channels.cache.get(config.channelId);
                    if (!channel) continue; // Channel deleted? We can't recover easily without recreating it.

                    try {
                        await channel.messages.fetch(config.messageId);
                    } catch (e) {
                        // Message not found (deleted)
                        console.log(`⚠️ Dashboard missing in ${guild.name} on startup. Regenerating...`);
                        await dashboard.sendDashboard(channel, guildId);
                    }
                }
            }
        } catch (e) {
            console.error('❌ Error in Smart Recovery:', e);
        }

        // Status Rotation
        const activities = [
            { name: 'Monkey Music 🐒', type: ActivityType.Listening },
            { name: `Serving ${client.guilds.cache.size} Servers 🌍`, type: ActivityType.Playing },
            { name: 'Type /help to start 🚀', type: ActivityType.Competing }
        ];

        let i = 0;
        setInterval(() => {
            client.user.setPresence({
                activities: [activities[i]],
                status: 'online',
            });
            i = (i + 1) % activities.length;
        }, 5000);
    },
};
