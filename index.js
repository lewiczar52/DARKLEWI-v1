const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const axios = require('axios');
const moment = require('moment');
const os = require('os');

const PREFIX = '.';
const OWNER = 'lewi999';
const BOTNAME = 'DARKLEWI😈';
const VERSION = '2.0.0';
const SIGNATURE = '\n\n*Lewi999 did it*';
let startTime = Date.now();
let autoViewStatus = true;
let autoLikeStatus = true;
let autoTyping = false;

// ===== PAIRING CODE (change to your number with country code, no + or spaces) =====
const PHONE_NUMBER = '254712345678'; // <-- CHANGE THIS TO YOUR NUMBER e.g 2547XXXXXXXX

const client = new Client({
    authStrategy: new LocalAuth({ dataPath: './session' }),
    puppeteer: { 
        headless: "new",
        args: [
            '--no-sandbox', 
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    }
});

// ===== UTILS =====
function formatUptime(ms) {
    let s = Math.floor(ms/1000);
    let m = Math.floor(s/60); s%=60;
    let h = Math.floor(m/60); m%=60;
    return `${h}h ${m}m ${s}s`;
}
function getRAM() {
    let used = process.memoryUsage().heapUsed / 1024 / 1024;
    let total = os.totalmem() / 1024 / 1024;
    let percent = Math.floor((used/total)*100);
    return `RAM: ${used.toFixed(0)}MB / ${total.toFixed(0)}MB (${percent}%)`;
}

// Simulate typing
async function type(chat) {
    if (autoTyping) {
        await chat.sendStateTyping();
        await new Promise(resolve => setTimeout(resolve, 1500));
    }
}

// ===== MENU TEXT =====
const menuText = `
╔═══〔  ♚︎ ${BOTNAME} ♚︎ 〕═══❒
║╭───────────────◆
║│ *❍ ${BOTNAME} ᴍᴇɴᴜ*
║╰───────────────◆
╚══════════════════❒

╔══════════════════❒
║ ♚︎ *ᴘʀᴇғɪx:* [ ${PREFIX} ]
║ ♚︎ *ᴏᴡɴᴇʀ:* ${OWNER}
║ ♚︎ *ᴍᴏᴅᴇ:* ᴘᴜʙʟɪᴄ
║ ♚︎ *ᴘʟᴀᴛғᴏʀᴍ:* ᴡʜᴀᴛsᴀᴘᴘ
║ ♚︎ *sᴘᴇᴇᴅ:* {speed} Ms
║ ♚︎ *ᴜᴘᴛɪᴍᴇ:* {uptime}
║ ♚︎ *ᴠᴇʀsɪᴏɴ:* ${VERSION}
║ ♚︎ *ʀᴀᴍ:* {ram}
╚══════════════════❒

╔══════════════════❒
║ ❍ *ᴀɪ ᴍᴇɴᴜ* ❍
║ ♚︎ .ai <text>
║ ♚︎ .gpt <text>
╚══════════════════❒

╔══════════════════❒
║ ❍ *ᴜsᴇʀ ᴍᴇɴᴜ* ❍
║ ♚︎ .ping
║ ♚︎ .owner
║ ♚︎ .menu
║ ♚︎ .setpp (reply to image)
╚══════════════════❒

╔══════════════════❒
║ ❍ *ᴅᴏᴡɴʟᴏᴀᴅ ᴍᴇɴᴜ* ❍
║ ♚︎ .play <song name>
║ ♚︎ .tiktok <url>
╚══════════════════❒

╔══════════════════❒
║ ❍ *ᴀᴜᴛᴏ ᴍᴇɴᴜ* ❍
║ ♚︎ .autoviewstatus on/off
║ ♚︎ .autolikestatus on/off
║ ♚︎ .autotyping on/off
╚══════════════════❒

╔══════════════════❒
║ ❍ *ғᴜɴ ᴍᴇɴᴜ* ❍
║ ♚︎ .joke
║ ♚︎ .8ball <question>
║ ♚︎ .truth
║ ♚︎ .dare
╚══════════════════❒

╔══════════════════❒
║ ❍ *sᴛɪᴄᴋᴇʀ ᴍᴇɴᴜ* ❍
║ ♚︎ .sticker (reply to image)
╚══════════════════❒

Type ${PREFIX}menu to see this again
`;

// ===== BOT EVENTS =====
client.on('ready', () => {
    console.log(`${BOTNAME} is online!`);
});

client.on('qr', (qr) => {
    console.log('QR received, requesting pairing code instead...');
    client.requestPairingCode(PHONE_NUMBER).then((code) => {
        console.log('================ PAIRING CODE ================');
        console.log(`Your code: ${code}`);
        console.log('Go to WhatsApp > Linked Devices > Link with phone number');
        console.log('==============================================');
    }).catch(e => {
        console.log('Error getting pairing code:', e.message);
        console.log('Bot might already be logged in. Check ./session folder');
    });
});

client.on('authenticated', () => {
    console.log('Authenticated successfully!');
});

client.on('auth_failure', msg => {
    console.error('AUTHENTICATION FAILURE', msg);
});

client.initialize();

client.on('message', async message => {
    try {
        // ===== AUTO VIEW/LIKE STATUS =====
        if (message.isStatus) {
            if (autoViewStatus) {
                await message.getChat().then(chat => chat.sendSeen());
            }
            if (autoLikeStatus) {
                try { await message.react('❤️'); } catch(e){}
            }
            return;
        }

        if (!message.body.startsWith(PREFIX)) return;
        
        const args = message.body.slice(PREFIX.length).trim().split(/ +/);
        const command = args.shift().toLowerCase();
        const text = args.join(' ');
        const chat = await message.getChat();

        // ===== COMMANDS =====
        if (command === 'menu' || command === 'help') {
            await type(chat);
            let speed = Date.now();
            await message.reply('Calculating...' + SIGNATURE);
            speed = Date.now() - speed;
            return message.reply(menuText
                .replace('{speed}', speed)
                .replace('{uptime}', formatUptime(Date.now() - startTime))
                .replace('{ram}', getRAM()) + SIGNATURE
            );
        }

        if (command === 'ping') {
            await type(chat);
            let start = Date.now();
            await message.reply('Pong!' + SIGNATURE);
            return message.reply(`Speed: ${Date.now() - start} ms` + SIGNATURE);
        }

        if (command === 'owner') {
            await type(chat);
            return message.reply(`Owner: ${OWNER}\nBot: ${BOTNAME} v${VERSION}` + SIGNATURE);
        }

        if (command === 'autoviewstatus') {
            autoViewStatus = text === 'on';
            return message.reply(`Auto View Status: ${autoViewStatus ? 'ON' : 'OFF'}` + SIGNATURE);
        }

        if (command === 'autolikestatus') {
            autoLikeStatus = text === 'on';
            return message.reply(`Auto Like Status: ${autoLikeStatus ? 'ON' : 'OFF'}` + SIGNATURE);
        }

        if (command === 'autotyping') {
            autoTyping = text === 'on';
            return message.reply(`Auto Typing: ${autoTyping ? 'ON' : 'OFF'}` + SIGNATURE);
        }

        // ===== SET PROFILE PICTURE =====
        if (command === 'setpp') {
            await type(chat);
            let media;
            if (message.hasMedia) {
                media = await message.downloadMedia();
            } else if (message.hasQuotedMsg) {
                const quoted = await message.getQuotedMessage();
                if (quoted.hasMedia) {
                    media = await quoted.downloadMedia();
                }
            }
            if (media) {
                await client.setProfilePicture(media);
                return message.reply('Profile picture updated!' + SIGNATURE);
            }
            return message.reply('Reply to an image with .setpp' + SIGNATURE);
        }

        // ===== PLAY (YouTube Audio) =====
        if (command === 'play') {
            if (!text) return message.reply('Example: .play despacito' + SIGNATURE);
            try {
                await type(chat);
                await message.reply('Searching...' + SIGNATURE);
                let res = await axios.get(`https://api.safone.dev/youtube?query=${encodeURIComponent(text)}`, { timeout: 10000 });
                if (!res.data.url) return message.reply('Song not found' + SIGNATURE);
                
                const audio = await MessageMedia.fromUrl(res.data.url, { unsafeMime: true });
                return message.reply(audio, undefined, { caption: `🎵 ${res.data.title}` + SIGNATURE });
            } catch (e) {
                return message.reply('Error downloading song. API might be down.' + SIGNATURE);
            }
        }

        // ===== TIKTOK DOWNLOAD =====
        if (command === 'tiktok' || command === 'tt') {
            if (!text) return message.reply('Example: .tiktok <tiktok url>' + SIGNATURE);
            try {
                await type(chat);
                await message.reply('Downloading...' + SIGNATURE);
                let res = await axios.get(`https://api.safone.dev/tiktok?url=${encodeURIComponent(text)}`, { timeout: 15000 });
                if (!res.data.video) return message.reply('Invalid TikTok link' + SIGNATURE);
                
                const video = await MessageMedia.fromUrl(res.data.video, { unsafeMime: true });
                return message.reply(video, undefined, { caption: `✅ @${res.data.author || 'tiktok'}` + SIGNATURE });
            } catch (e) {
                return message.reply('Error downloading video. API might be down.' + SIGNATURE);
            }
        }

        // ===== AI (free API) =====
        if (command === 'ai' || command === 'gpt') {
            if (!text) return message.reply('Example: .ai hello' + SIGNATURE);
            try {
                await type(chat);
                let res = await axios.get(`https://api.safone.dev/chatgpt?message=${encodeURIComponent(text)}`, { timeout: 10000 });
                return message.reply((res.data.message || 'No response') + SIGNATURE);
            } catch {
                return message.reply('AI API error' + SIGNATURE);
            }
        }

        // ===== FUN =====
        if (command === 'joke') {
            await type(chat);
            let res = await axios.get('https://official-joke-api.appspot.com/random_joke');
            return message.reply(`${res.data.setup}\n\n${res.data.punchline}` + SIGNATURE);
        }

        if (command === '8ball') {
            await type(chat);
            const replies = ['Yes', 'No', 'Maybe', 'Ask later', 'Definitely', 'Never'];
            return message.reply(replies[Math.floor(Math.random()*replies.length)] + SIGNATURE);
        }

        if (command === 'truth') {
            await type(chat);
            const truths = ['What is your biggest fear?', 'Have you ever lied to me?', 'What is your secret talent?'];
            return message.reply(truths[Math.floor(Math.random()*truths.length)] + SIGNATURE);
        }

        if (command === 'dare') {
            await type(chat);
            const dares = ['Send a voice note singing', 'Change your status to "I love DARKLEWI😈"', 'Send your last photo'];
            return message.reply(dares[Math.floor(Math.random()*dares.length)] + SIGNATURE);
        }

        // ===== STICKER =====
        if (command === 'sticker' || command === 's') {
            await type(chat);
            let media;
            if (message.hasMedia) {
                media = await message.downloadMedia();
            } else if (message.hasQuotedMsg) {
                const quoted = await message.getQuotedMessage();
                if (quoted.hasMedia) {
                    media = await quoted.downloadMedia();
                }
            }
            if (media) {
                return message.reply(media, undefined, { sendMediaAsSticker: true });
            }
            return message.reply('Reply to an image/video with .sticker' + SIGNATURE);
        }

    } catch (e) {
        console.log(e);
        message.reply('Error: ' + e.message + SIGNATURE);
    }
});