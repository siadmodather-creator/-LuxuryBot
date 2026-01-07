
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('./db');

function getDashboardContent(guild, queue = null, song = null) {
    const embed = new EmbedBuilder()
        .setColor('#FF4500') // Fire Orange
        .setTitle('🔥   𝑴𝑶𝑵𝐊𝐄𝐘   𝐌𝐔𝐒𝐈𝐂   🔥')
        .setImage('attachment://banner.jpg') // Set banner as default image
        .setFooter({ text: '𝑴𝑶𝑵𝐊𝐄𝐘 𝐌𝐔𝐒𝐈𝐂 System', iconURL: guild?.client.user.displayAvatarURL() });

    let description =
        '> **🔸  Join a Voice Channel**\n' +
        '> **🔸  Type a Song Name or Link**\n' +
        '> **🔸  Control via Buttons Below**\n\n' +
        '*Experience the heat of the beat.*';

    // If a song is playing, add it to the top of the description or as fields
    if (song && queue) {
        const status = queue.paused ? '⏸️ **Paused**' : '▶️ **Now Playing**';
        const progressBar = createProgressBar(queue.currentTime, song.duration);

        // Add Song Info BELOW the instructions
        description =
            description +
            `\n\n▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬\n` +
            `** ${status}**\n` +
            `[${song.name}](${song.url}) \n` +
            `\`${progressBar}\`\n\`[${queue.formattedCurrentTime} / ${song.formattedDuration}]\`\n\n` +
            `Requested by: ${song.user}\n`;

        // SWAP: Song Art -> Big Image (Bottom), Banner -> Thumbnail (Top Right)
        embed.setImage(song.thumbnail);
        embed.setThumbnail('attachment://banner.jpg');
    } else {
        // IDLE: Banner -> Big Image
        embed.setImage('attachment://banner.jpg');
    }

    embed.setDescription(description);

    // State variables for user's logic
    const playerState = song ? 'playing' : 'idle';
    const isPaused = queue?.paused;
    const loopMode = queue?.repeatMode || 0;
    const autoplay = queue?.autoplay;
    const isPlaying = playerState === 'playing';

    // Row 1: Vol-, Pause, Stop, Skip, Vol+ (5 buttons)
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('voldown').setEmoji('<:Gemini_Generated_Image_hzmq16hzm:1458260866708275410>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('pause_resume').setEmoji(isPaused ? '<:ChtGPTImageSep20202502_34_38AM:1418743818500444191>' : '<:ChatGImageSep20202502_34_38AM:1418743704247734325>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('stop').setEmoji('<:ChatGPImageSep20202502_34_38AM:1418743722287562783>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('skip').setEmoji('<:ChatGPTImageSep20202502_33_30AM:1418743685675221074>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('volup').setEmoji('<:ChtPTImageSep20202502_34_38AM:1418743853237669958>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle')
    );

    // Row 2: Loop, Shuffle, Queue, Autoplay (4 buttons)
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('loop').setEmoji('<:ChatPTImageSep20202502_34_38AM:1418743765128056954>').setStyle(loopMode > 0 ? ButtonStyle.Primary : ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('shuffle').setEmoji('<:ChaGPTImageSep20202502_34_38AM:1418743789807206483>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('queue').setEmoji('<:ChatGTImageSep20202502_34_38AM:1418743743452024912>').setStyle(ButtonStyle.Secondary).setDisabled(playerState === 'idle'),
        new ButtonBuilder().setCustomId('autoplay').setEmoji('<:ChatPImageSep20202502_34_38AM:1418743875568144394>').setStyle(queue?.autoplay ? ButtonStyle.Success : ButtonStyle.Secondary).setDisabled(playerState === 'idle')
    );

    // Row 2 Removed (consolidated) -> Filters becomes Row 3 logic below


    // Row 4: Filters
    const row4 = new ActionRowBuilder().addComponents(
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
            .setDisabled(playerState === 'idle')
    );

    return {
        embeds: [embed],
        components: [row1, row2, row4],
        files: [{ attachment: './src/assets/dashboard_banner.jpg', name: 'banner.jpg' }]
    };
}

// Helper for Progress Bar
function createProgressBar(current, total, size = 18) {
    if (total === 0) return '🔘' + '▬'.repeat(size - 1);
    const progress = Math.round((size * current) / total);
    const empty = size - progress;
    return '▬'.repeat(progress) + '🔘' + '▬'.repeat(empty > 0 ? empty : 0);
}

module.exports = {
    getDashboardContent,
    sendDashboard: async (channel, guildId) => {
        try {
            const content = getDashboardContent(channel.guild);
            const msg = await channel.send(content);

            // Update DB
            db.setGuild(guildId, channel.id, msg.id);

            return msg;
        } catch (error) {
            console.error('Failed to send dashboard:', error);
            return null;
        }
    }
};
