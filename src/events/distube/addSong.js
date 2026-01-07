const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'addSong',
    execute(client, queue, song) {
        // Disabled per user request to reduce spam
        /*
        const embed = new EmbedBuilder()
            .setColor('#2F3136')
            .setDescription(`✅ **Added to queue:** [${song.name}](${song.url}) - \`${song.formattedDuration}\``)
            .setFooter({ text: `Requested by ${song.user.tag}`, iconURL: song.user.displayAvatarURL() });

        queue.textChannel.send({ embeds: [embed] });
        */
    },
};
