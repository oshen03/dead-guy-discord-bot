import { checkSpam, checkInvites, checkMentions, checkBadWords } from './filters.js';
import { warnUser, getUserWarnings } from './warnings.js';
import { logActivity } from '../utils/logger.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rules = JSON.parse(readFileSync(join(__dirname, '../../config/rules.json'), 'utf8'));

export async function moderateMessage(message) {
    if (!rules.moderation.enabled) return;

    let violation = null;
    let action = null;

    if (rules.moderation.autoDelete.spam && checkSpam(message)) {
        violation = 'SPAM';
        action = 'DELETE';
    }

    if (rules.moderation.autoDelete.invites && checkInvites(message)) {
        violation = 'INVITE_LINK';
        action = 'DELETE';
    }

    if (rules.moderation.autoDelete.mentions.enabled && checkMentions(message)) {
        violation = 'EXCESSIVE_MENTIONS';
        action = 'DELETE';
    }

    if (checkBadWords(message)) {
        violation = 'FILTERED_CONTENT';
        action = 'DELETE';
    }

    if (violation) {
        await executeAction(message, violation, action);
    }
}

async function executeAction(message, violation, action) {
    try {
        if (action === 'DELETE') {
            await message.delete();
            
            logActivity('MODERATION', {
                action: 'MESSAGE_DELETED',
                violation,
                user: message.author.tag,
                content: message.content
            });

            if (rules.warnings.enabled) {
                const warnings = await warnUser(message.author, message.guild, violation);
                
                if (warnings >= rules.warnings.maxWarnings) {
                    await message.channel.send(`${rules.responses.ruleViolation} <@${message.author.id}>`);
                }
            }
        }
    } catch (error) {
        console.error('Error executing moderation action:', error);
        logActivity('ERROR', `Failed to moderate: ${error.message}`);
    }
}
