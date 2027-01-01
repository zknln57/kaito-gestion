const { UniversalLog, LogsConfig } = require('./database');
const { createEmbed } = require('./embed');

function formatTarget(guild, targetId, targetName, type) {
    if (type === 'vocal' || type === 'channels') {
        const ch = guild.channels.cache.get(targetId);
        return ch ? `<#${ch.id}>` : (targetName ? `#${targetName}` : 'N/A');
    }
    if (type === 'messages') {
        const ch = guild.channels.cache.get(targetId);
        return ch ? `<#${ch.id}>` : 'N/A';
    }
    if (type === 'roles') {
        const role = guild.roles.cache.get(targetId);
        return role ? `<@&${role.id}>` : (targetName || 'N/A');
    }
    const member = guild.members.cache.get(targetId);
    return member ? `<@${member.id}>` : (targetName || 'N/A');
}

async function logEvent(guild, { type, action, actorId, targetId, targetName, content }) {
    const timestamp = Date.now();

    await UniversalLog.create({
        guildId: guild.id,
        type, action,
        actorId: actorId || null,
        targetId: targetId || null,
        targetName: targetName || null,
        content: content || '',
        timestamp
    });

    const row = await LogsConfig.findOne({ guildId: guild.id, key: type });
    if (!row) return;

    const channel = guild.channels.cache.get(row.channelId);
    if (!channel) return;

    const actor = actorId ? `<@${actorId}>` : 'Système';
    const target = targetId ? formatTarget(guild, targetId, targetName, type) : 'N/A';

    channel.send({
        embeds: [createEmbed(`📋 ${action.toUpperCase()} — ${type}`, content || 'Aucun détail', [
            { name: 'Acteur', value: actor, inline: true },
            { name: 'Cible', value: target, inline: true }
        ])]
    }).catch(() => {});
}

async function getHistory(userId, filters = {}) {
    const query = { $or: [{ actorId: userId }, { targetId: userId }] };
    if (filters.type) query.type = filters.type;
    if (filters.action) query.action = filters.action;
    if (filters.since) query.timestamp = { $gte: filters.since };

    return UniversalLog.find(query)
        .sort({ timestamp: -1 })
        .skip(filters.offset || 0)
        .limit(filters.limit || 10)
        .lean();
}

async function countHistory(userId, filters = {}) {
    const query = { $or: [{ actorId: userId }, { targetId: userId }] };
    if (filters.type) query.type = filters.type;
    if (filters.action) query.action = filters.action;
    if (filters.since) query.timestamp = { $gte: filters.since };

    return UniversalLog.countDocuments(query);
}

module.exports = { logEvent, getHistory, countHistory };
