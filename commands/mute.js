const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { Sanction } = require('../utils/database');
const hierarchy = require('../utils/hierarchy');
const { logEvent } = require('../utils/logger');
const { checkArgs } = require('../utils/argsChecker');

const MOTIFS = [
    { label: 'Spam léger (5 min)', value: 'spam_5', duration: 5 },
    { label: 'Spam répétitif (15 min)', value: 'spam_15', duration: 15 },
    { label: 'Flood (30 min)', value: 'flood_30', duration: 30 },
    { label: 'Insulte légère (45 min)', value: 'insulte_45', duration: 45 },
    { label: 'Insulte grave (1h)', value: 'insulte_60', duration: 60 },
    { label: 'NSFW léger (1h)', value: 'nsfw_60', duration: 60 },
    { label: 'NSFW grave (2h)', value: 'nsfw_120', duration: 120 },
    { label: 'Contenu sexuel (2h)', value: 'sexuel_120', duration: 120 },
    { label: 'Caractère sexuel (2h)', value: 'caractere_120', duration: 120 },
    { label: 'Attente de ban (2h)', value: 'attente_ban_120', duration: 120 },
    { label: 'Provocation (30 min)', value: 'provoc_30', duration: 30 },
    { label: 'Raid (2h)', value: 'raid_120', duration: 120 },
    { label: 'Publicité (1h)', value: 'pub_60', duration: 60 },
    { label: 'Autre (15 min)', value: 'autre_15', duration: 15 }
];

module.exports = {
    name: 'mute',
    aliases: ['tempmute', 'unmute'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();
        const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (cmd === 'unmute') {
            if (!checkArgs(message, args, 1, `${client.prefix}unmute @membre|ID`)) return;
            if (!target) return message.reply('Membre introuvable.');
            const check = await hierarchy.canSanction(message.member, target);
            if (!check.ok) return message.reply({ embeds: [createEmbed('❌ Interdit', check.reason)] });

            await target.timeout(null).catch(() => {});
            await Sanction.create({ userId: target.id, staffId: message.author.id, type: 'unmute', reason: 'Unmute manuel', createdAt: Date.now(), active: 0 });
            await logEvent(message.guild, { type: 'moderation', action: 'unmute', actorId: message.author.id, targetId: target.id, targetName: target.user.tag });
            return message.reply({ embeds: [createEmbed('🔊 Unmute', `${target} a été unmute.`)] });
        }

        if (!checkArgs(message, args, 1, `${client.prefix}${cmd} @membre|ID`)) return;
        if (!target) return message.reply('Membre introuvable.');

        const check = await hierarchy.canSanction(message.member, target);
        if (!check.ok) return message.reply({ embeds: [createEmbed('❌ Interdit', check.reason)] });

        const embed = createEmbed('🔇 Panel Mute', `Cible : ${target}\nChoisis un motif prédéfini ci-dessous :`);
        const select = new StringSelectMenuBuilder()
            .setCustomId(`mute_motif_${target.id}`)
            .setPlaceholder('Choisir un motif...')
            .addOptions(MOTIFS.map(m => ({ label: m.label, value: m.value })));

        const msg = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            const motif = MOTIFS.find(m => m.value === i.values[0]);
            const durationMs = motif.duration * 60 * 1000;
            const expiresAt = Date.now() + durationMs;

            await target.timeout(durationMs, motif.label).catch(() => {});
            await Sanction.create({
                userId: target.id, staffId: message.author.id, type: 'mute',
                reason: motif.label, duration: durationMs, createdAt: Date.now(), expiresAt, active: 1
            });
            await logEvent(message.guild, { type: 'moderation', action: 'mute', actorId: message.author.id, targetId: target.id, targetName: target.user.tag, content: motif.label });

            await i.update({ embeds: [createEmbed('✅ Mute appliqué', `Cible : ${target}\nMotif : **${motif.label}**\nDurée : ${motif.duration} min`)], components: [] });
        });
    }
};
