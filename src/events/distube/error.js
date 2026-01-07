const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'error',
    async execute(client, error, queue) {
        console.error('DisTube Error:', error.message);

        const channel = queue?.textChannel;

        // Handle specific errors
        if (error.errorCode === 'SOUNDCLOUD_PLUGIN_RATE_LIMITED') {
            if (channel) {
                const embed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('⚠️ SoundCloud Rate Limited')
                    .setDescription('SoundCloud has temporarily blocked the bot IP. Attempting to play from YouTube/Spotify instead if available, or please use another source.')
                    .setFooter({ text: 'Auto-recovery' });
                // channel.send({ embeds: [embed] }).catch(console.error);
                console.log('[Silenced Error Notification]: SoundCloud Rate Limited');
            }
            return;
        }

        if (channel) {
            /*
            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ An Error Occurred')
                .setDescription(error.message ? error.message.slice(0, 2000) : 'Unknown error')
                .setFooter({ text: 'Error Handling' });

            channel.send({ embeds: [embed] }).catch(console.error);
            */
            console.log('[Silenced Error Notification]:', error.message);
        }
    }
};
