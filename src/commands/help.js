const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('✨ Show the list of available commands'),

    async execute(client, interaction) {
        const embed = new EmbedBuilder()
            .setColor('#FF4500')
            .setTitle('🔥 𝑴𝑶𝑵𝑲𝑬𝒀 𝐌𝐔𝐒𝐈𝐂 Help')
            .setDescription('Welcome to the most premium play experience. Select a category below to see commands.')
            .setThumbnail(client.user.displayAvatarURL())
            .addFields(
                { name: '🎵 Music', value: 'Control playback, volume, and queue.', inline: true },
                { name: '🎧 Filters', value: 'Apply professional audio effects.', inline: true },
                { name: '⚙️ Utilities', value: 'Bot settings and info.', inline: true }
            )
            .setFooter({ text: 'Select a category from the menu below', iconURL: interaction.guild.iconURL() });

        const row = new ActionRowBuilder()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('help_category_select')
                    .setPlaceholder('Choose a Category')
                    .addOptions([
                        {
                            label: 'Music Commands',
                            description: 'Play, Stop, Skip, Volume, etc.',
                            value: 'help_music',
                            emoji: '🎵'
                        },
                        {
                            label: 'Audio Filters',
                            description: 'Bassboost, 8D, Nightcore, etc.',
                            value: 'help_filters',
                            emoji: '🎧'
                        },
                        {
                            label: 'Utils',
                            description: 'Ping, Stats, etc.',
                            value: 'help_utils',
                            emoji: '⚙️'
                        }
                    ])
            );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
