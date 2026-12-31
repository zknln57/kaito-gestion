const { logEvent } = require('../utils/logger');

module.exports = (client) => {
    // ---------- MESSAGES ----------
    client.on('messageCreate', (msg) => {
        if (!msg.guild || msg.author.bot) return;
        logEvent(msg.guild, {
            type: 'messages', action: 'envoi', actorId: msg.author.id,
            targetId: msg.channel.id, targetName: msg.channel.name,
            content: msg.content.slice(0, 500)
        });
    });

    client.on('messageUpdate', (oldMsg, newMsg) => {
        if (!newMsg.guild || newMsg.author?.bot || oldMsg.content === newMsg.content) return;
        logEvent(newMsg.guild, {
            type: 'messages', action: 'modification', actorId: newMsg.author.id,
            targetId: newMsg.channel.id, targetName: newMsg.channel.name,
            content: `Avant : ${oldMsg.content}\nAprès : ${newMsg.content}`
        });
    });

    client.on('messageDelete', (msg) => {
        if (!msg.guild || msg.author?.bot) return;
        logEvent(msg.guild, {
            type: 'messages', action: 'suppression', actorId: msg.author.id,
            targetId: msg.channel.id, targetName: msg.channel.name,
            content: msg.content
        });
    });

    client.on('messageDeleteBulk', (msgs) => {
        const first = msgs.first();
        if (!first?.guild) return;
        logEvent(first.guild, {
            type: 'messages', action: 'bulk_delete', actorId: null,
            targetId: first.channel.id, targetName: first.channel.name,
            content: `${msgs.size} messages supprimés`
        });
    });

    // ---------- RÉACTIONS ----------
    client.on('messageReactionAdd', (reaction, user) => {
        if (!reaction.message.guild || user.bot) return;
        logEvent(reaction.message.guild, {
            type: 'reaction', action: 'ajout', actorId: user.id,
            targetId: reaction.message.id,
            content: `Réaction ${reaction.emoji.name}`
        });
    });

    client.on('messageReactionRemove', (reaction, user) => {
        if (!reaction.message.guild || user.bot) return;
        logEvent(reaction.message.guild, {
            type: 'reaction', action: 'retrait', actorId: user.id,
            targetId: reaction.message.id,
            content: `Réaction ${reaction.emoji.name}`
        });
    });

    // ---------- RÔLES ----------
    client.on('guildMemberUpdate', (oldM, newM) => {
        const added = newM.roles.cache.filter(r => !oldM.roles.cache.has(r.id));
        const removed = oldM.roles.cache.filter(r => !newM.roles.cache.has(r.id));

        if (added.size) logEvent(newM.guild, {
            type: 'roles', action: 'ajout', targetId: newM.id, targetName: newM.user.tag,
            content: `Ajoutés : ${added.map(r => `${r.name} (${r.id})`).join(', ')}`
        });
        if (removed.size) logEvent(newM.guild, {
            type: 'roles', action: 'retrait', targetId: newM.id, targetName: newM.user.tag,
            content: `Retirés : ${removed.map(r => `${r.name} (${r.id})`).join(', ')}`
        });
    });

    client.on('roleCreate', (r) => logEvent(r.guild, { type: 'roles', action: 'création', targetId: r.id, targetName: r.name }));
    client.on('roleDelete', (r) => logEvent(r.guild, { type: 'roles', action: 'suppression', targetId: r.id, targetName: r.name }));
    client.on('roleUpdate', (o, n) => logEvent(n.guild, { type: 'roles', action: 'modification', targetId: n.id, targetName: n.name }));

    // ---------- SALONS ----------
    client.on('channelCreate', (c) => { if (c.guild) logEvent(c.guild, { type: 'channels', action: 'création', targetId: c.id, targetName: c.name }); });
    client.on('channelDelete', (c) => { if (c.guild) logEvent(c.guild, { type: 'channels', action: 'suppression', targetId: c.id, targetName: c.name }); });
    client.on('channelUpdate', (o, n) => {
        if (!n.guild || o.name === n.name) return;
        logEvent(n.guild, { type: 'channels', action: 'modification', targetId: n.id, targetName: n.name, content: `${o.name} → ${n.name}` });
    });

    // ---------- VOCAL ----------
    client.on('voiceStateUpdate', (o, n) => {
        const m = n.member;
        if (!m) return;
        if (!o.channel && n.channel) logEvent(n.guild, { type: 'vocal', action: 'join', actorId: m.id, targetId: n.channel.id, targetName: n.channel.name });
        if (o.channel && !n.channel) logEvent(o.guild, { type: 'vocal', action: 'leave', actorId: m.id, targetId: o.channel.id, targetName: o.channel.name });
        if (o.channel && n.channel && o.channel.id !== n.channel.id) logEvent(n.guild, { type: 'vocal', action: 'move', actorId: m.id, targetId: n.channel.id, targetName: n.channel.name, content: `${o.channel.name} → ${n.channel.name}` });
    });

    // ---------- MEMBRES ----------
    client.on('guildMemberAdd', (m) => logEvent(m.guild, { type: 'members', action: 'arrivée', targetId: m.id, targetName: m.user.tag }));
    client.on('guildMemberRemove', (m) => logEvent(m.guild, { type: 'members', action: 'départ', targetId: m.id, targetName: m.user.tag }));

    // ---------- MODÉRATION ----------
    client.on('guildBanAdd', (b) => logEvent(b.guild, { type: 'moderation', action: 'ban', targetId: b.user.id, targetName: b.user.tag }));
    client.on('guildBanRemove', (b) => logEvent(b.guild, { type: 'moderation', action: 'unban', targetId: b.user.id, targetName: b.user.tag }));

    // ---------- INVITATIONS ----------
    client.on('inviteCreate', (i) => { if (i.guild) logEvent(i.guild, { type: 'invitations', action: 'création', actorId: i.inviter?.id, targetId: i.code }); });
    client.on('inviteDelete', (i) => { if (i.guild) logEvent(i.guild, { type: 'invitations', action: 'suppression', targetId: i.code }); });
};
