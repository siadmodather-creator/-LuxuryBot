const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

module.exports = {
    nowPlayingEmbed: (queue, song) => {
        const status = queue.paused ? 'Paused ⏸️' : 'Playing ▶️';
        // Simple progress bar implementation
        let percent = 0;
        if (song.duration > 0) {
            percent = queue.currentTime / song.duration;
        }
        const progress = Math.min(15, Math.max(0, Math.round(15 * percent)));
        const empty = 15 - progress;
        const progressBar = '▬'.repeat(progress) + '🔘' + '▬'.repeat(empty) + ` [${queue.formattedCurrentTime}/${song.formattedDuration}]`;

        const embed = new EmbedBuilder()
            .setColor('#FF4500') // Fire Orange // Dark aesthetic
            .setAuthor({ name: 'Now Playing', iconURL: 'https://cdn.discordapp.com/emojis/967604471926685737.gif?size=96&quality=lossless' })
            .setTitle(song.name)
            .setURL(song.url)
            .setThumbnail(song.thumbnail)
            .setDescription(`${status}\n\n${progressBar}`)
            .addFields(
                { name: 'Requested by', value: `${song.user}`, inline: true },
                { name: 'Duration', value: `${song.formattedDuration}`, inline: true },
                { name: 'Queue', value: `${queue.songs.length} song(s)`, inline: true }
            )
            .setFooter({ text: '𝑴𝑶𝑵𝑲𝑬𝒀 𝐌𝐔𝐒𝐈𝐂', iconURL: queue.voiceChannel.guild.iconURL() });

        return embed;
    },

    getMusicControls: (queue) => {
        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('prev').setEmoji('⏮️').setStyle(ButtonStyle.Secondary).setDisabled(!queue.previousSongs.length),
            new ButtonBuilder().setCustomId('pause_resume').setEmoji(queue.paused ? '▶️' : '⏸️').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('stop').setEmoji('⏹️').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('skip').setEmoji('⏭️').setStyle(ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('loop').setEmoji(queue.repeatMode === 1 ? '🔂' : (queue.repeatMode === 2 ? '🔁' : '↪️')).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('shuffle').setEmoji('🔀').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('autoplay').setEmoji('🤖').setLabel(queue.autoplay ? 'On' : 'Off').setStyle(queue.autoplay ? ButtonStyle.Success : ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('voldown').setEmoji('🔉').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('volup').setEmoji('🔊').setStyle(ButtonStyle.Secondary)
        );

        // Filter Menu
        const row3 = new ActionRowBuilder().addComponents(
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

        return [row1, row2, row3];
    }
};
