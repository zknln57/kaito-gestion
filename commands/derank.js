const { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const hierarchy = require('../utils/hierarchy');

module.exports = {
    name: 'derank',
    async execute(message) {
        const target = message.mentions.members.first();
        if (!target) return message.reply('Mentionne un membre.');
        const check = await hierarchy.canSanction(message.member, target);
        if (!check.ok) return message.reply({ embeds: [createEmbed('❌ Interdit', check.reason)] });

        const roles = target.roles.cache.filter(r => r.name !== '@everyone' && !r.managed);
        const embed = createEmbed('🛡️ Panel Derank', `Cible : **${target.user.username}**\nRôles cibles : ${roles.map(r => r.name).join(', ')}`);
        const select = new StringSelectMenuBuilder().setCustomId(`derank_sel_${target.id}`).setPlaceholder('Rôles à retirer').setMaxValues(Math.min(roles.size, 25)).addOptions(roles.map(r => ({ label: r.name, value: r.id })));

        const row1 = new ActionRowBuilder().addComponents(select);
        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`derank_confirm_${target.id}`).setLabel('Confirmer').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`derank_all_${target.id}`).setLabel('Retirer tous les rôles').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('derank_cancel').setLabel('Annuler').setStyle(ButtonStyle.Danger)
        );

        const msg = await message.reply({ embeds: [embed], components: [row1, row2] });
        const collector = msg.createMessageComponentCollector({ time: 120000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            if (i.customId.startsWith('derank_all')) { await target.roles.set([]); return i.update({ embeds: [createEmbed('✅ Derank total', `${target} a perdu tous ses rôles.`)], components: [] }); }
            if (i.customId.startsWith('derank_confirm')) { const sel = i.component[0]?.options?.filter(o => o.default)?.map(o => o.value) || roles.map(r => r.id); await target.roles.remove(sel); return i.update({ embeds: [createEmbed('✅ Derank', `${target} a été derank.`)], components: [] }); }
            if (i.customId === 'derank_cancel') return i.update({ embeds: [createEmbed('❌ Annulé', 'Opération annulée.')], components: [] });
        });
    }
};
