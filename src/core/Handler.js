const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');

class Handler {
    constructor(client) {
        this.client = client;
    }

    async loadCommands() {
        const commandsPath = path.join(__dirname, '../commands');
        // Ensure directory exists
        if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath, { recursive: true });

        const commandFiles = [];
        const slashCommands = [];

        // Helper to read recursively if needed, but for now flat is fine or one level deep
        // Let's support category folders
        const dirs = fs.readdirSync(commandsPath).filter(file => fs.statSync(path.join(commandsPath, file)).isDirectory());

        // Also check root command files
        const rootFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
        for (const file of rootFiles) {
            const filePath = path.join(commandsPath, file);
            const command = require(filePath);
            if (command.data && command.execute) {
                this.client.commands.set(command.data.name, command);
                slashCommands.push(command.data.toJSON());
                commandFiles.push(file);
            }
        }

        for (const dir of dirs) {
            const dirPath = path.join(commandsPath, dir);
            const files = fs.readdirSync(dirPath).filter(file => file.endsWith('.js'));
            for (const file of files) {
                const filePath = path.join(dirPath, file);
                const command = require(filePath);
                if (command.data && command.execute) {
                    this.client.commands.set(command.data.name, command);
                    slashCommands.push(command.data.toJSON());
                    commandFiles.push(file);
                }
            }
        }

        console.log(`✅ Loaded ${commandFiles.length} commands.`);

        // Register Slash Commands
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        try {
            console.log('⏳ Started refreshing application (/) commands.');

            // We use applicationCommands(clientId) to register global commands
            // Need clientId. We can get it from the token or wait until login? 
            // Better to wait until login or decode token. 
            // Usually we do this after login or separately. 
            // For now, let's just store them and register in the ready event or a separate method.
            this.client.slashData = slashCommands;

        } catch (error) {
            console.error(error);
        }
    }

    async loadEvents() {
        const eventsPath = path.join(__dirname, '../events');
        if (!fs.existsSync(eventsPath)) fs.mkdirSync(eventsPath, { recursive: true });

        // Distube Events
        const distubeEventsPath = path.join(eventsPath, 'distube');
        if (fs.existsSync(distubeEventsPath)) {
            const distubeFiles = fs.readdirSync(distubeEventsPath).filter(file => file.endsWith('.js'));
            for (const file of distubeFiles) {
                const filePath = path.join(distubeEventsPath, file);
                const event = require(filePath);
                if (event.name && event.execute) {
                    this.client.distube.on(event.name, (...args) => event.execute(this.client, ...args));
                }
            }
        }

        // Client Events
        const clientEventsPath = path.join(eventsPath, 'client');
        if (fs.existsSync(clientEventsPath)) {
            const clientFiles = fs.readdirSync(clientEventsPath).filter(file => file.endsWith('.js'));
            for (const file of clientFiles) {
                const filePath = path.join(clientEventsPath, file);
                const event = require(filePath);
                if (event.name && event.execute) {
                    if (event.once) {
                        this.client.once(event.name, (...args) => event.execute(this.client, ...args));
                    } else {
                        this.client.on(event.name, (...args) => event.execute(this.client, ...args));
                    }
                }
            }
        }

        console.log('✅ Events loaded.');
    }

    async registerSlashCommands() {
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        try {
            await rest.put(
                Routes.applicationCommands(this.client.user.id),
                { body: this.client.slashData },
            );
            console.log('✅ Successfully reloaded application (/) commands.');
        } catch (error) {
            console.error(error);
        }
    }
}

module.exports = Handler;
