const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('📜 Show the current music queue'),

    async execute(client, interaction) {
        const queue = client.distube.getQueue(interaction.guildId);
        if (!queue) return interaction.reply({ content: '❌ No music is playing!', ephemeral: true });

        const q = queue.songs
            .map((song, i) => `${i === 0 ? 'Playing:' : `${i}.`} ${song.name} - \`${song.formattedDuration}\``)
            .join('\n');

        const embed = new EmbedBuilder()
            .setColor('#FF4500')
            .setTitle('📜 Server Queue')
            .setDescription(`${q.substring(0, 4000)}`) // Limit char count
            .setFooter({ text: '𝑴𝑶𝑵𝑲𝑬𝒀 𝐌𝐔𝐒𝐈𝐂', iconURL: interaction.guild.iconURL() });

        await interaction.reply({ embeds: [embed] });
    }
};
