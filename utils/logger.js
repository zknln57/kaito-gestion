const { UniversalLog, LogsConfig } = require('./database');
const { createEmbed } = require('./embed');

async function logEvent(guild, { type, action, actorId, targetId, targetName, content }) {
    const timestamp = Date.now();

    await UniversalLog.create({
        guildId: guild.id,
        type,
        action,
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

    channel.send({
        embeds: [createEmbed(`📋 ${action.toUpperCase()} — ${type}`, content || 'Aucun détail', [
            { name: 'Acteur', value: actorId ? `<@${actorId}>` : 'Système', inline: true },
            { name: 'Cible', value: targetId ? `<@${targetId}>` : (targetName || 'N/A'), inline: true }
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
