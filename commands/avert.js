const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const warnings = require('../utils/warnings');
const hierarchy = require('../utils/hierarchy');
const config = require('../config.json');
const { logEvent } = require('../utils/logger');
const { checkArgs } = require('../utils/argsChecker');

module.exports = {
    name: 'avert',
    aliases: ['warn'],
    async execute(message, args) {
        if (!checkArgs(message, args, 2, `${message.client.prefix}avert @membre <raison>`)) return;

        const target = message.mentions.members.first();
        if (!target) return message.reply('Membre introuvable.');
        const reason = args.slice(1).join(' ') || 'Aucune raison';

        const check = await hierarchy.canSanction(message.member, target);
        if (!check.ok) return message.reply({ embeds: [createEmbed('❌ Interdit', check.reason)] });

        const embed = createEmbed('⚠️ Avertissement', `Cible : ${target}\nRaison : ${reason}\n\nChoisis le type ci-dessous :`);
        const select = new StringSelectMenuBuilder()
            .setCustomId(`avert_type_${target.id}`)
            .setPlaceholder('Choisir le type...')
            .addOptions(Object.entries(config.avertissements.types).map(([key, v]) => ({ label: v.label, value: key, emoji: v.emoji })));

        const msg = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            const type = i.values[0];
            const typeData = config.avertissements.types[type];

            await warnings.add(target.id, message.author.id, type, reason);
            if (typeData.derank) await target.roles.set([]).catch(() => {});
            if (type === 'blr') {
                const roles = target.roles.cache.filter(r => r.id !== message.guild.id).map(r => r.id);
                await warnings.addBlr(target.id, message.author.id, reason, roles);
            }

            await logEvent(message.guild, { type: 'moderation', action: `avert_${type}`, actorId: message.author.id, targetId: target.id, targetName: target.user.tag, content: reason });
            await i.update({ embeds: [createEmbed('✅ Avertissement appliqué', `Type : **${typeData.label}**\nCible : ${target}\nRaison : ${reason}`)], components: [] });
        });
    }
};
