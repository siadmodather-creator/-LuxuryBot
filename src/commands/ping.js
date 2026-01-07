const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('🏓 Check the bot\'s latency'),

    async execute(client, interaction) {
        const sent = await interaction.reply({ content: 'Pinging...', fetchReply: true, ephemeral: true });
        const latency = sent.createdTimestamp - interaction.createdTimestamp;

        await interaction.editReply({
            content: `🏓 Pong!\nLatency: \`${latency}ms\`\nAPI Latency: \`${Math.round(client.ws.ping)}ms\``
        });
    }
};
