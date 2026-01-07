const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('seek')
        .setDescription('⏩ Seek to a specific time in the song')
        .addIntegerOption(option =>
            option.setName('seconds')
                .setDescription('Time in seconds')
                .setRequired(true)
        ),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        const time = interaction.options.getInteger('seconds');
        queue.seek(time);
        await interaction.reply({ content: `⏩ Seeked to \`${time}\` seconds!` });
    }
};
