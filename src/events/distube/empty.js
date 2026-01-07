const dashboard = require('../../utils/dashboard');
const db = require('../../utils/db');

module.exports = {
    name: 'empty',
    async execute(client, queue) {
        const setupData = db.getGuild(queue.textChannel.guild.id);

        if (setupData && setupData.channelId === queue.textChannel.id) {
            try {
                const msg = await queue.textChannel.messages.fetch(setupData.messageId);
                const content = dashboard.getDashboardContent(queue.textChannel.guild);
                await msg.edit(content);
            } catch (e) {
                console.log('Setup message not found on empty, skipping reset.');
            }
        }

        // queue.textChannel.send('Channel is empty. Leaving...');
    }
};
