const db = require('../../utils/db');
const dashboard = require('../../utils/dashboard');

module.exports = {
    name: 'messageDelete',
    async execute(client, message) {
        if (!message.guild) return;

        const data = db.getGuild(message.guild.id);
        if (!data) return;

        // If the deleted message is the dashboard message
        if (message.id === data.messageId) {
            console.log(`⚠️ Dashboard deleted in ${message.guild.name}. Regenerating...`);

            // Check if channel still exists
            const channel = message.guild.channels.cache.get(data.channelId);
            if (channel) {
                await dashboard.sendDashboard(channel, message.guild.id);
            }
        }
    }
};
