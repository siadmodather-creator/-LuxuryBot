const { ExtractorPlugin, DisTubeError, Song } = require('distube');
const { spawn } = require('child_process');
const path = require('path');

class SpotifySearchFix extends ExtractorPlugin {
    constructor() {
        super();
        const isWindows = process.platform === 'win32';
        this.ytDlpPath = path.join(__dirname, '../../node_modules/@distube/yt-dlp/bin', isWindows ? 'yt-dlp.exe' : 'yt-dlp');
    }

    validate(string) {
        try {
            new URL(string);
            return false;
        } catch {
            return true;
        }
    }

    async resolve(query, options) {
        // console.log(`[SpotifySearchFix] Searching for: ${query}`);
        try {
            const song = await this.searchSong(query, options);
            return song;
        } catch (e) {
            throw new DisTubeError('SEARCH_ERROR', e);
        }
    }

    async searchSong(query, options) {
        return new Promise((resolve, reject) => {
            const process = spawn(this.ytDlpPath, [
                `ytsearch1:${query}`,
                '--dump-single-json',
                '--no-warnings',
                '--no-check-certificate',
                '--prefer-free-formats'
            ]);

            let output = '';
            process.stdout.on('data', d => output += d);
            process.on('close', code => {
                if (code === 0) {
                    try {
                        const json = JSON.parse(output);
                        const entry = json.entries ? json.entries[0] : json;

                        // Create a proper Song object
                        const info = {
                            id: entry.id,
                            url: entry.webpage_url,
                            name: entry.title,
                            duration: entry.duration,
                            uploader: { name: entry.uploader, url: entry.uploader_url },
                            thumbnail: entry.thumbnail,
                            source: 'youtube',
                            views: entry.view_count,
                            playFromSource: true, // Important!
                            plugin: this
                        };

                        resolve(new Song(info, { member: options?.member, metadata: options?.metadata }));
                    } catch (e) {
                        reject(e);
                    }
                } else {
                    reject(new Error('yt-dlp search failed'));
                }
            });
        });
    }

    async getStreamURL(song) {
        if (!song.url) throw new Error('No URL');
        return new Promise((resolve, reject) => {
            const args = [
                song.url,
                '--get-url',
                '--format', 'bestaudio/best',
                '--no-warnings',
                '--no-check-certificate'
            ];
            const process = spawn(this.ytDlpPath, args);
            let output = '';
            process.stdout.on('data', d => output += d);
            process.on('close', code => {
                if (code === 0 && output) {
                    resolve(output.trim());
                } else {
                    reject(new Error('Failed to get stream URL'));
                }
            });
        });
    }

    async getRelatedSongs(song) {
        if (!song) return [];
        const artist = song.uploader?.name || song.name.split('-')[0].trim();
        const query = `${artist} music mix`;

        // console.log(`[SpotifySearchFix] Fetching related songs for: ${artist}`);

        return new Promise((resolve) => {
            // Fetch 5 related songs
            const process = spawn(this.ytDlpPath, [
                `ytsearch10:${query}`,
                '--dump-single-json',
                '--no-warnings',
                '--no-check-certificate',
                '--prefer-free-formats',
                '--flat-playlist' // Faster, gets basics
            ]);

            let output = '';
            process.stdout.on('data', d => output += d);
            process.on('close', code => {
                if (code === 0) {
                    try {
                        const json = JSON.parse(output);
                        const entries = json.entries || [];

                        // Map to Song objects, excluding current song
                        const related = entries
                            .filter(e => e.id !== song.id)
                            .map(entry => {
                                return new Song({
                                    id: entry.id,
                                    url: entry.url || `https://www.youtube.com/watch?v=${entry.id}`,
                                    name: entry.title,
                                    duration: entry.duration,
                                    uploader: { name: entry.uploader, url: entry.uploader_url },
                                    thumbnail: null, // Basic search might not have thumbnails unless full dump
                                    source: 'youtube',
                                    playFromSource: true,
                                    plugin: this
                                }, { member: song.member, metadata: song.metadata });
                            });

                        resolve(related);
                    } catch (e) {
                        resolve([]);
                    }
                } else {
                    resolve([]);
                }
            });
        });
    }
}

module.exports = SpotifySearchFix;
