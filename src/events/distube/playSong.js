const { getMusicControls } = require('../../utils/embeds');
const dashboard = require('../../utils/dashboard'); // Import dashboard

module.exports = {
    name: 'playSong',
    async execute(client, queue, song) {
        const db = require('../../utils/db');
        const setupData = db.getGuild(queue.textChannel.guild.id);

        // Check if we are in the setup channel
        if (setupData && setupData.channelId === queue.textChannel.id) {
            try {
                const msg = await queue.textChannel.messages.fetch(setupData.messageId);

                // Use dashboard with Song Info
                const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);

                await msg.edit(content);

                // Use the existing message for collector
                this.handleCollector(client, queue, song, msg, setupData);
                return;
            } catch (e) {
                console.log('Setup message not found or deleted, falling back to normal message.');
            }
        }

        // Normal Behavior (send new message - e.g. for other channels)
        // Note: The user requested fixed dashboard, mainly for the specific channel.
        // For other channels we can still use the old embeds or just the dashboard style.
        // Let's use the dashboard style for consistency.
        const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
        const msg = await queue.textChannel.send(content);

        // FIX: If we are in the setup channel (and fell through due to missing msg), update the DB!
        if (setupData && setupData.channelId === queue.textChannel.id) {
            db.setGuild(queue.textChannel.guild.id, queue.textChannel.id, msg.id);
        }

        this.handleCollector(client, queue, song, msg, setupData);
    },

    handleCollector(client, queue, song, msg, setupData) {
        const time = song.duration > 0 ? song.duration * 1000 : 600000;
        const collector = msg.createMessageComponentCollector({ time });

        // LIVE DASHBOARD UPDATE:
        // Clear any existing interval to prevent duplicates
        if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);

        // Update dashboard every 5 seconds to show progress
        queue.dashboardInterval = setInterval(async () => {
            try {
                // Stop if queue is empty or song changed
                if (!queue || !queue.songs.length || queue.songs[0].id !== song.id || queue.paused) {
                    clearInterval(queue.dashboardInterval);
                    return;
                }

                const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
                await msg.edit(content);
            } catch (err) {
                // If message is deleted or other error, stop interval
                clearInterval(queue.dashboardInterval);
            }
        }, 5000); // 5 seconds interval

        collector.on('collect', async (i) => {
            try {
                if (!i.member.voice.channel || i.member.voice.channel.id !== queue.voiceChannel.id) {
                    return i.reply({ content: '❌ You must be in the same voice channel!', ephemeral: true });
                }

                collector.resetTimer();

                switch (i.customId) {
                    case 'pause_resume':
                        if (queue.paused) {
                            queue.resume();
                            // Restart interval on resume
                            if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
                            queue.dashboardInterval = setInterval(async () => {
                                try {
                                    if (!queue || !queue.songs.length || queue.songs[0].id !== song.id || queue.paused) {
                                        clearInterval(queue.dashboardInterval);
                                        return;
                                    }
                                    const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
                                    await msg.edit(content);
                                } catch (e) { clearInterval(queue.dashboardInterval); }
                            }, 800); // Update every 0.8s (CRITICAL: Discord WILL rate limit this eventually)
                        } else {
                            queue.pause();
                            // Clear interval on pause to save resources
                            if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
                        }
                        break; // Will update below

                    case 'skip':
                        if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
                        await i.deferUpdate();
                        try {
                            queue.skip();
                            if (!setupData || msg.id !== setupData.messageId) {
                                msg.delete().catch(() => { });
                            }
                        } catch (e) { queue.stop(); }
                        return; // Skip updates, "finish/playSong" will handle it

                    case 'stop':
                        if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
                        queue.stop();
                        if (setupData && msg.id === setupData.messageId) {
                            const content = dashboard.getDashboardContent(queue.textChannel.guild);
                            await i.update(content);
                        } else {
                            await i.deferUpdate();
                            msg.delete().catch(() => { });
                        }
                        return;

                    case 'prev':
                        if (queue.dashboardInterval) clearInterval(queue.dashboardInterval);
                        await i.deferUpdate();
                        try { queue.previous(); } catch (e) { }
                        return;

                    case 'loop':
                        // Simple Toggle: Off (0) <-> Song (1)
                        // This fixes the confusing "3-click" cycle for users who just want to loop the song.
                        queue.setRepeatMode(queue.repeatMode === 0 ? 1 : 0);
                        break;

                    case 'shuffle':
                        queue.shuffle();
                        await i.reply({ content: '🔀 Shuffled!', ephemeral: true });
                        return; // No need to update embed typically unless we show queue

                    case 'volup':
                        try {
                            queue.setVolume(Math.min(queue.volume + 10, 100));
                            await i.reply({ content: `🔊 Volume: ${queue.volume}%`, ephemeral: true });
                        } catch (e) {
                            await i.reply({ content: '❌ Error changing volume.', ephemeral: true });
                        }
                        break;

                    case 'voldown':
                        try {
                            queue.setVolume(Math.max(queue.volume - 10, 0));
                            await i.reply({ content: `🔉 Volume: ${queue.volume}%`, ephemeral: true });
                        } catch (e) {
                            await i.reply({ content: '❌ Error changing volume.', ephemeral: true });
                        }
                        break;

                    case 'seek_backward':
                        await i.deferUpdate();
                        try {
                            queue.seek(Math.max(queue.currentTime - 10, 0));
                            // Force immediate update
                            const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
                            await msg.edit(content);
                        } catch (e) { }
                        break;

                    case 'seek_forward':
                        await i.deferUpdate();
                        try {
                            queue.seek(Math.min(queue.currentTime + 10, song.duration));
                            // Force immediate update
                            const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
                            await msg.edit(content);
                        } catch (e) { }
                        break;


                    case 'autoplay':
                        queue.toggleAutoplay();
                        break;
                }

                // Update the dashboard (e.g. paused state, loop button)
                const content = dashboard.getDashboardContent(queue.textChannel.guild, queue, song);
                await i.update(content);

            } catch (error) {
                // console.error('Collector Interaction Error:', error);
            }
        });

        /*
        collector.on('end', () => {
             // We don't want to disable buttons on the dashboard for the setup message
             // because it's meant to be persistent.
        });
        */
    },
};
