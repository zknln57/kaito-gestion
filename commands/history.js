const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { getHistory, countHistory } = require('../utils/logger');

const state = new Map();

module.exports = {
    name: 'history',
    data: new SlashCommandBuilder()
        .setName('history')
        .setDescription('Historique d\'un membre')
        .addUserOption(o => o.setName('membre').setDescription('Cible').setRequired(true)),

    async execute(message, args, client, interaction = null) {
        const isSlash = !!interaction;
        const target = isSlash ? interaction.options.getUser('membre') : (message.mentions.users.first() || message.author);
        const authorId = isSlash ? interaction.user.id : message.author.id;
        state.set(authorId, { type: null, page: 1 });

        const build = async () => {
            const f = state.get(authorId);
            const logs = await getHistory(target.id, { ...f, limit: 10, offset: (f.page - 1) * 10 });
            const total = await countHistory(target.id, f);
            const lines = logs.map(l => `**${l.action}** (${l.type}) · ${new Date(l.timestamp).toLocaleString('fr-FR')}`).join('\n') || 'Aucun log.';
            const embed = createEmbed(
                `🔍 Historique de ${target.username}`,
                `<@${target.id}> · ${f.type ? f.type : 'Tous les types'}\n\n${lines}\n\n**${total} log(s) · page ${f.page} sur ${Math.ceil(total / 10) || 1}**`
            );

            const row1 = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder().setCustomId('h_type').setPlaceholder('Types de logs').addOptions([
                    { label: 'Tous', value: 'all' }, { label: 'Messages', value: 'messages' }, { label: 'Rôles', value: 'roles' },
                    { label: 'Vocal', value: 'vocal' }, { label: 'Modération', value: 'moderation' }, { label: 'Salons', value: 'channels' },
                    { label: 'Réactions', value: 'reaction' }
                ])
            );
            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('h_prev').setLabel('◀').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('h_next').setLabel('▶').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('h_reset').setLabel('↩️ Reset').setStyle(ButtonStyle.Secondary)
            );
            return { embeds: [embed], components: [row1, row2] };
        };

        const payload = await build();

        let msg;
        if (isSlash) {
            if (!interaction.replied && !interaction.deferred) {
                msg = await interaction.reply({ ...payload, fetchReply: true });
            } else {
                msg = await interaction.editReply(payload);
            }
        } else {
            msg = await message.reply(payload);
        }

        const collector = msg.createMessageComponentCollector({ time: 180000 });
        collector.on('collect', async (i) => {
            if (i.user.id !== authorId) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            const f = state.get(authorId);
            if (i.isStringSelectMenu()) f.type = i.values[0] === 'all' ? null : i.values[0];
            if (i.isButton()) {
                if (i.customId === 'h_prev' && f.page > 1) f.page--;
                if (i.customId === 'h_next') f.page++;
                if (i.customId === 'h_reset') { f.type = null; f.page = 1; }
            }
            f.page = f.page || 1;
            await i.update(await build());
        });
    }
};
