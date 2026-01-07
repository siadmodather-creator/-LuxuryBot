const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('⏭️ Skip the current song'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        try {
            const song = await queue.skip();
            await interaction.reply({ content: `⏭️ Skipped! Now playing:\n${song.name}`, ephemeral: true });
        } catch (e) {
            await interaction.reply({ content: '❌ No more songs in queue!', ephemeral: true });
        }
    }
};
