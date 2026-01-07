const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('▶️ Resume the music'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        if (!queue.paused) {
            return interaction.reply({ content: '⚠️ Music is already playing!', ephemeral: true });
        }

        queue.resume();
        await interaction.reply({ content: '▶️ Resumed the music!' });
    }
};
