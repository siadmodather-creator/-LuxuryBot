const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('⏸️ Pause the music'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        if (queue.paused) {
            return interaction.reply({ content: '⚠️ Music is already paused!', ephemeral: true });
        }

        queue.pause();
        await interaction.reply({ content: '⏸️ Paused the music!' });
    }
};
