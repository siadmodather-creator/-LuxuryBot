const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const db = require('../utils/db');
const dashboard = require('../utils/dashboard');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('🛠️ Create a dedicated music request channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(client, interaction) {
        await interaction.deferReply({ ephemeral: true });

        try {
            // Create Channel
            const channel = await interaction.guild.channels.create({
                name: '《🎶》〢【𝑴𝑶𝑵𝑲𝑬𝒀-𝐌𝐔𝐒𝐈𝐂】',
                type: ChannelType.GuildText,
                topic: 'Send a song name or link here to play it!',
                permissionOverwrites: [
                    {
                        id: interaction.guild.roles.everyone,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
                    },
                    {
                        id: client.user.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.AttachFiles],
                    }
                ]
            });

            // Send Banner/Dashboard via Utility
            await dashboard.sendDashboard(channel, interaction.guild.id);

            await interaction.editReply(`✅ Setup complete! Created ${channel}`);

        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ Failed to create setup channel. Check my permissions.');
        }
    }
};
