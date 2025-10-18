import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rules = JSON.parse(readFileSync(join(__dirname, '../../config/rules.json'), 'utf8'));

export function checkSpam(message) {
    const content = message.content;
    
    if (/(.)\1{10,}/.test(content)) return true;
    
    if (content.length > 10) {
        const capsCount = (content.match(/[A-Z]/g) || []).length;
        if (capsCount / content.length > 0.7) return true;
    }
    
    return false;
}

export function checkInvites(message) {
    const invitePattern = /(discord\.(gg|io|me|li)|discordapp\.com\/invite)\/.+/gi;
    return invitePattern.test(message.content);
}

export function checkMentions(message) {
    const maxMentions = rules.moderation.autoDelete.mentions.maxMentions;
    const totalMentions = message.mentions.users.size + message.mentions.roles.size;
    return totalMentions > maxMentions;
}

export function checkBadWords(message) {
    const badWords = rules.moderation.filters.badWords;
    if (badWords.length === 0) return false;
    
    const content = message.content.toLowerCase();
    return badWords.some(word => content.includes(word.toLowerCase()));
}

export function checkBlockedDomains(message) {
    const blockedDomains = rules.moderation.filters.blockedDomains;
    if (blockedDomains.length === 0) return false;
    
    const urlPattern = /https?:\/\/([^\s/]+)/gi;
    const urls = message.content.match(urlPattern) || [];
    
    return urls.some(url => {
        return blockedDomains.some(domain => url.includes(domain));
    });
}
