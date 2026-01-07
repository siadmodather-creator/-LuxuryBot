const db = require('../../utils/db');

module.exports = {
    name: 'messageCreate',
    async execute(client, message) {
        if (message.author.bot || !message.guild) return;

        const data = db.getGuild(message.guild.id);
        if (!data || message.channel.id !== data.channelId) return;

        // Delete the user's message to keep chat clean
        setTimeout(() => message.delete().catch(() => { }), 1000);

        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) {
            return message.channel.send('❌ You must be in a voice channel!').then(m => setTimeout(() => m.delete(), 3000));
        }

        const permissions = voiceChannel.permissionsFor(client.user);
        if (!permissions.has('Connect') || !permissions.has('Speak')) {
            return message.channel.send('❌ I need permissions to join your channel!').then(m => setTimeout(() => m.delete(), 3000));
        }

        try {
            let query = message.content;

            // Distube handles search automatically now

            await client.distube.play(voiceChannel, query, {
                member: message.member,
                textChannel: message.channel,
                message: message
            });
        } catch (error) {
            console.error(error);
        }
    }
};
