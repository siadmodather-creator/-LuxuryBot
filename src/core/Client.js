const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { SpotifyPlugin } = require('@distube/spotify');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const { YtDlpPlugin } = require('@distube/yt-dlp');
const SpotifySearchFix = require('../plugins/SpotifySearchFix');
const Handler = require('./Handler');
const fs = require('fs');
const path = require('path');

class BotClient extends Client {
    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers
            ],
            partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember],
            failIfNotExists: false,
            allowedMentions: {
                parse: ['users', 'roles'],
                repliedUser: false
            }
        });

        this.commands = new Collection();
        this.config = process.env;
        this.handler = new Handler(this);

        // DisTube Setup
        this.distube = new DisTube(this, {
            emitNewSongOnly: true,
            emitAddSongWhenCreatingQueue: false,
            emitAddListWhenCreatingQueue: false,
            savePreviousSongs: true,
            nsfw: false,
            plugins: [
                // new YouTubePlugin(), // Essential for searching Spotify tracks
                new SpotifyPlugin({
                    api: {
                        clientId: process.env.SPOTIFY_CLIENT_ID,
                        clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
                    },
                }),
                new SpotifySearchFix(), // Custom fix for Spotify searching
                new YtDlpPlugin({ update: false })
            ]
        });
    }

    async connect() {
        const token = process.env.TOKEN;
        if (!token) {
            console.error('❌ Token not found in .env file!');
            process.exit(1);
        }

        await this.handler.loadEvents();
        await this.handler.loadCommands();
        await this.login(token);
    }
}

module.exports = BotClient;
