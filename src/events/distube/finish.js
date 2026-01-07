const dashboard = require('../../utils/dashboard');
const db = require('../../utils/db');

module.exports = {
    name: 'finish',
    async execute(client, queue) {
        if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
        const setupData = db.getGuild(queue.textChannel.guild.id);

        if (setupData && setupData.channelId === queue.textChannel.id) {
            try {
                const msg = await queue.textChannel.messages.fetch(setupData.messageId);
                const content = dashboard.getDashboardContent(queue.textChannel.guild);
                await msg.edit(content);
            } catch (e) {
                console.log('Setup message not found on finish, skipping reset.');
            }
        } else {
            // Optional: Send a "Finished" embed if distinct from setup channel
            // queue.textChannel.send('✅ Queue finished!');
        }
    }
};
