const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('🖼️ Displays the avatar of a user.')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to get the avatar of')
                .setRequired(false)),
    async execute(client, interaction) {
        const user = interaction.options.getUser('user') || interaction.user;

        const avatarUrl = user.displayAvatarURL({ size: 1024, dynamic: true });

        const embed = new EmbedBuilder()
            .setColor('#E67E22') // Monkey Music Orange
            .setTitle(`${user.username}'s Avatar`)
            .setImage(avatarUrl)
            .setFooter({ text: '𝑴𝑶𝑵𝑲𝑬𝒀 𝐌𝐔𝐒𝐈𝐂', iconURL: client.user.displayAvatarURL() });

        // Add a button link? Typically standard responses just use the embed link or title link.
        // Let's make the title clickable.
        embed.setURL(avatarUrl);

        await interaction.reply({ embeds: [embed] });
    },
};
