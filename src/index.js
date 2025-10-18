import { Client, GatewayIntentBits, Events } from 'discord.js';
import dotenv from 'dotenv';
import { moderateMessage } from './moderation/messageHandler.js';
import { logActivity } from './utils/logger.js';

dotenv.config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration
    ]
});

client.once(Events.ClientReady, (c) => {
    console.log(`Dead Guy is watching... (${c.user.tag})`);
    logActivity('BOT_START', 'Dead Guy has started watching');
});

client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;

    logActivity('MESSAGE', {
        user: message.author.tag,
        content: message.content,
        channel: message.channel.name
    });

    await moderateMessage(message);
});

client.on(Events.GuildMemberAdd, (member) => {
    logActivity('MEMBER_JOIN', {
        user: member.user.tag,
        id: member.id
    });
});

client.on(Events.GuildMemberRemove, (member) => {
    logActivity('MEMBER_LEAVE', {
        user: member.user.tag,
        id: member.id
    });
});

client.on(Events.Error, (error) => {
    console.error('Dead Guy encountered an error:', error);
    logActivity('ERROR', error.message);
});

client.login(process.env.DISCORD_TOKEN);
