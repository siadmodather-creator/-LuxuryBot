const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('loop')
        .setDescription('🔁 Toggle repeat mode (off, song, queue)')
        .addStringOption(option =>
            option.setName('mode')
                .setDescription('Loop mode')
                .setRequired(true)
                .addChoices(
                    { name: 'Off', value: 'off' },
                    { name: 'Song', value: 'song' },
                    { name: 'Queue', value: 'queue' }
                )
        ),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        const mode = interaction.options.getString('mode');
        let modeCode = 0;
        if (mode === 'song') modeCode = 1;
        if (mode === 'queue') modeCode = 2;

        queue.setRepeatMode(modeCode);
        await interaction.reply({ content: `🔁 Repeat mode set to: **${mode.toUpperCase()}**` });
    }
};
