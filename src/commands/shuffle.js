const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shuffle')
        .setDescription('🔀 Shuffle the current queue'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        queue.shuffle();
        await interaction.reply({ content: '🔀 Queue shuffled!' });
    }
};
