const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const warnings = require('../utils/warnings');
const hierarchy = require('../utils/hierarchy');
const { logEvent } = require('../utils/logger');

module.exports = {
    name: 'blr',
    aliases: ['unblr', 'blacklistrang'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();
        const target = message.mentions.members.first();
        if (!target) return message.reply('Mentionne un membre.');

        const check = await hierarchy.canSanction(message.member, target);
        if (!check.ok) return message.reply({ embeds: [createEmbed('❌ Interdit', check.reason)] });

        if (cmd === 'unblr') {
            await warnings.removeBlr(target.id);
            await logEvent(message.guild, { type: 'moderation', action: 'unblr', actorId: message.author.id, targetId: target.id, targetName: target.user.tag });
            return message.reply({ embeds: [createEmbed('✅ UNBLR', `${target} retiré de la blacklist rang.`)] });
        }

        const roles = message.guild.roles.cache.filter(r => r.name !== '@everyone' && !r.managed && r.id !== message.guild.id).first(25);
        const select = new StringSelectMenuBuilder()
            .setCustomId(`blr_sel_${target.id}`)
            .setPlaceholder('Rôles à blacklister')
            .setMinValues(1).setMaxValues(Math.min(roles.size, 25))
            .addOptions(roles.map(r => ({ label: r.name, value: r.id })));

        const msg = await message.reply({ embeds: [createEmbed('🚫 Blacklist Rang', `Cible : ${target}\nSélectionne les rôles à blacklister.`)], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            await warnings.addBlr(target.id, message.author.id, 'BLR appliqué', i.values);
            await target.roles.remove(i.values).catch(() => {});
            await logEvent(message.guild, { type: 'moderation', action: 'blr', actorId: message.author.id, targetId: target.id, targetName: target.user.tag, content: i.values.join(', ') });
            await i.update({ embeds: [createEmbed('🚫 BLR appliqué', `${target} ne pourra plus obtenir ces rôles.`)], components: [] });
        });
    }
};
