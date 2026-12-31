const { ActionRowBuilder, StringSelectMenuBuilder, ChannelSelectMenuBuilder, ChannelType } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { LogsConfig } = require('../utils/database');

module.exports = {
    name: 'logs',
    async execute(message) {
        const guild = message.guild;
        const types = ['messages', 'vocal', 'moderation', 'roles', 'channels', 'permissions', 'invitations', 'tickets', 'members', 'whitelist', 'audit', 'reaction'];

        const buildEmbed = async () => {
            let desc = 'Configuration des salons de logs :\n\n';
            for (const t of types) {
                const row = await LogsConfig.findOne({ guildId: guild.id, key: t }).lean();
                desc += `**${t}** : ${row ? `<#${row.channelId}>` : '❌'}\n`;
            }
            return createEmbed('📋 Configuration Logs', desc);
        };

        const menu = new StringSelectMenuBuilder()
            .setCustomId('logs_cat')
            .setPlaceholder('Choisir catégorie')
            .addOptions(types.map(t => ({ label: t, value: t })));

        const msg = await message.reply({ embeds: [await buildEmbed()], components: [new ActionRowBuilder().addComponents(menu)] });
        const collector = msg.createMessageComponentCollector({ time: 300000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

            if (i.isStringSelectMenu()) {
                const cat = i.values[0];
                const chSel = new ChannelSelectMenuBuilder()
                    .setCustomId(`logs_set_${cat}`)
                    .setPlaceholder('Choisir salon')
                    .addChannelTypes(ChannelType.GuildText);
                await i.reply({ content: `Salon pour **${cat}** :`, components: [new ActionRowBuilder().addComponents(chSel)], ephemeral: true });
            }

            if (i.isChannelSelectMenu()) {
                const cat = i.customId.replace('logs_set_', '');
                const ch = i.channels.first();
                await LogsConfig.updateOne({ guildId: guild.id, key: cat }, { guildId: guild.id, key: cat, channelId: ch.id }, { upsert: true });
                await i.reply({ content: `✅ ${cat} → ${ch}`, ephemeral: true });
                await msg.edit({ embeds: [await buildEmbed()] });
            }
        });
    }
};
