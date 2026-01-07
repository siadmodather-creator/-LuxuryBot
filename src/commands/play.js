const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('🎶 Play a song from YouTube, Spotify, or SoundCloud')
        .addStringOption(option =>
            option.setName('query')
                .setDescription('Name or URL of the song')
                .setRequired(true)
                .setAutocomplete(true)
        ),

    async autocomplete(client, interaction) {
        const focus = interaction.options.getFocused();
        if (!focus) return;
        // Simple optimization: only search if focus length > 2
        // We will assume using standard plugin logic or just let the user type.
        // Actually, Distube doesn't have a built-in "search for autocomplete".
        // We can skip this or implement a simple yt-search fetch.
        // For now, let's just return what they typed or minimal suggestions.
        // Implementing full search might be slow.
        try {
            // For now, no suggestions to avoid rate limits or implementation overhead.
            await interaction.respond([]);
        } catch (e) { }
    },

    async execute(client, interaction) {
        const { MessageFlags } = require('discord.js');
        try {
            // Defer immediately to prevent interaction timeout (3s window)
            // We use ephemeral deferral so we can send hidden error messages if needed
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        } catch (error) {
            console.error('[Interaction Defer Error]', error);
            // If we can't defer, the interaction is likely dead or handled elsewhere
            return;
        }

        try {
            let query = interaction.options.getString('query');
            const voiceChannel = interaction.member.voice.channel;

            if (!voiceChannel) {
                return interaction.editReply({ content: '❌ You need to be in a voice channel!' });
            }

            // Check permissions
            const permissions = voiceChannel.permissionsFor(client.user);
            if (!permissions.has('Connect') || !permissions.has('Speak')) {
                return interaction.editReply({ content: '❌ I need permissions to join and speak in your voice channel!' });
            }

            await client.distube.play(voiceChannel, query, {
                member: interaction.member,
                textChannel: interaction.channel
            });

            // If music starts successfully, we can make the reply public or just keep it ephemeral with status
            // note: You can't change ephemeral state after deferring.
            // So we will keep it ephemeral or send a new message in the channel?
            // Usually valid usage is:
            // 1. Defer (public) -> Everyone sees "Bot is thinking"
            // 2. Play music -> Edit reply "Searching..."

            // IF we want "Searching" to be visible to everyone, we must defer non-ephemeral.
            // But if there is an error (user not in VC), we want it ephemeral?
            // Discord slashes don't allow conditional ephemeral AFTER deferring. 
            // We must decide upfront.

            // Standard practice: Defer Publicly. If error (User not in VC), delete reply or show public error.
            // Let's switch to Public Deferral for music bot usability on success.
            // BUT for now, let's stick to what allows us to debug.
            // The user had `ephemeral: true`. Let's stick effectively to that but maybe switch to public if successful?
            // Actually, `client.distube` usually emits events that send messages to the channel. 
            // So the interaction reply is just for "Searching...".

            await interaction.editReply({ content: `🔍 **Searching and Queuing:** \`${query}\`` });
        } catch (error) {
            console.error('[Play Command Logic Error]', error);
            await interaction.editReply({ content: '❌ An error occurred: ' + error.message }).catch(() => { });
        }
    }
};
