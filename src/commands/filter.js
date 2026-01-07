const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('filter')
        .setDescription('🎧 Apply audio filters'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('filter_select')
                .setPlaceholder('Select Audio Filter')
                .addOptions([
                    { label: 'Off', value: 'off', description: 'Disable all filters', emoji: '❌' },
                    { label: '3D', value: '3d', description: 'Spatial audio effect', emoji: '🎧' },
                    { label: 'Bassboost', value: 'bassboost', description: 'Boost the low frequencies', emoji: '🔊' },
                    { label: 'Echo', value: 'echo', description: 'Add echo effect', emoji: '📢' },
                    { label: 'Nightcore', value: 'nightcore', description: 'Speed up and higher pitch', emoji: '🌙' },
                    { label: 'Vaporwave', value: 'vaporwave', description: 'Slow down and lower pitch', emoji: '🌊' }
                ])
        );

        await interaction.reply({ content: 'Select a filter below:', components: [row], ephemeral: true });
    }
};
