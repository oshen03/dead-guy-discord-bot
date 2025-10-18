import { logActivity } from '../utils/logger.js';

const warnings = new Map();

export async function warnUser(user, guild, reason) {
    const key = `${guild.id}-${user.id}`;
    const userWarnings = warnings.get(key) || [];
    
    userWarnings.push({
        reason,
        timestamp: Date.now()
    });
    
    warnings.set(key, userWarnings);
    
    logActivity('WARNING', {
        user: user.tag,
        guild: guild.name,
        reason,
        total: userWarnings.length
    });
    
    return userWarnings.length;
}

export function getUserWarnings(userId, guildId) {
    const key = `${guildId}-${userId}`;
    return warnings.get(key) || [];
}

export function clearUserWarnings(userId, guildId) {
    const key = `${guildId}-${userId}`;
    warnings.delete(key);
    
    logActivity('WARNING_CLEARED', {
        userId,
        guildId
    });
}

export function getGuildWarnings(guildId) {
    const guildWarnings = [];
    
    for (const [key, userWarnings] of warnings.entries()) {
        if (key.startsWith(guildId)) {
            const userId = key.split('-')[1];
            guildWarnings.push({
                userId,
                warnings: userWarnings
            });
        }
    }
    
    return guildWarnings;
}
