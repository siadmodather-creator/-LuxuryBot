const { InteractionType, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'interactionCreate',
    async execute(client, interaction) {
        // Chat Input Commands
        if (interaction.isChatInputCommand()) {
            console.log(`[Interaction] Received command: ${interaction.commandName} (ID: ${interaction.id})`);

            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(client, interaction);
            } catch (error) {
                console.error('[Interaction Error]', error);
                if (error.code === 10062 || error.code === 40060) return; // Ignore Unknown Interaction / Already Acknowledged

                const { MessageFlags } = require('discord.js');
                if (interaction.replied || interaction.deferred) {
                    await interaction.editReply({ content: '❌ An error occurred while executing this command!', flags: MessageFlags.Ephemeral }).catch(() => { });
                } else {
                    await interaction.reply({ content: '❌ An error occurred while executing this command!', flags: MessageFlags.Ephemeral }).catch(() => { });
                }
            }

            // Autocomplete
        } else if (interaction.type === InteractionType.ApplicationCommandAutocomplete) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.autocomplete(client, interaction);
            } catch (error) {
                console.error(error);
            }

            // Handle Select Menus (Help & Filters)
        } else if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'help_category_select') {
                const selected = interaction.values[0];
                let embed = new EmbedBuilder().setColor('#FF4500');

                if (selected === 'help_music') {
                    embed.setTitle('🎵 Music Commands')
                        .setDescription('`/ play < song > ` : Play a song\n` / stop` : Stop music\n` / skip` : Skip song\n` / pause` : Pause music\n` / resume` : Resume music\n` / loop` : Toggle loop\n` / shuffle` : Shuffle queue');
                } else if (selected === 'help_filters') {
                    embed.setTitle('🎧 Audio Filters')
                        .setDescription('`/ filter` : Open the Filter Menu to select 3D, Bassboost, Vaporwave, etc.');
                } else if (selected === 'help_utils') {
                    embed.setTitle('⚙️ Utility Commands')
                        .setDescription('`/ help` : Show this menu\n` / ping` : Check bot latency');
                }

                await interaction.update({ embeds: [embed] });
            }
        }
    },
};
