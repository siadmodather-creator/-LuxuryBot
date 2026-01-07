const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('autoplay')
        .setDescription('♾️ Toggle autoplay mode'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        const autoplay = queue.toggleAutoplay();
        await interaction.reply({ content: `♾️ Autoplay: **${autoplay ? 'ON' : 'OFF'}**` });
    }
};
