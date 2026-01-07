const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reset')
        .setDescription('🔄 Resets the music player and clears the queue.'),
    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);

        // Force stop and leave
        try {
            if (queue) {
                queue.stop();
                client.distube.voices.leave(interaction.guildId);
            } else {
                // Even if no queue, try to leave if connected
                client.distube.voices.leave(interaction.guildId);
            }
        } catch (e) {
            // Already left or error
        }

        const embed = new EmbedBuilder()
            .setColor('#2F3136')
            .setDescription('✅ **Player has been reset.**');

        await interaction.reply({ embeds: [embed] });
    },
};
