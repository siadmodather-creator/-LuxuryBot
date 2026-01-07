const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../../data', 'settings.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(dataPath))) {
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
}

// Ensure settings file exists
if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, '{}');
}

module.exports = {
    getGuild: (guildId) => {
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        return data[guildId] || null;
    },

    setGuild: (guildId, channelId, messageId) => {
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        data[guildId] = { channelId, messageId };
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    }
};
