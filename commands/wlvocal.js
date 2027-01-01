const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const whitelist = require('../utils/whitelist');
const { isWhitelistManager } = require('../utils/ownerCheck');

module.exports = {
    name: 'wlvocal',
    async execute(message) {
        if (!isWhitelistManager(message.member)) {
            return message.reply({ embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners du bot peuvent gérer les whitelists.')] });
        }

        const { users, roles } = await whitelist.getLists();
        const embed = createEmbed(
            '📋 Whitelist Vocal',
            `Membres : ${users.map(id => `<@${id}>`).join(', ') || 'Aucun'}\nRôles : ${roles.map(id => `<@&${id}>`).join(', ') || 'Aucun'}`
        );

        const row1 = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('wlv_role')
                .setPlaceholder('Ajouter rôle')
                .addOptions(message.guild.roles.cache.filter(r => r.name !== '@everyone').first(25).map(r => ({ label: r.name, value: r.id })))
        );

        const row2 = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('wlv_user')
                .setPlaceholder('Ajouter membre')
                .addOptions(message.guild.members.cache.filter(m => !m.user.bot).first(25).map(m => ({ label: m.user.tag, value: m.id })))
        );

        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('wlv_clear').setLabel('🗑️ Vider').setStyle(ButtonStyle.Danger)
        );

        const msg = await message.reply({ embeds: [embed], components: [row1, row2, row3] });
        const collector = msg.createMessageComponentCollector({ time: 120000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

            if (i.customId === 'wlv_role') {
                await whitelist.addVocalRole(i.values[0]);
                return i.reply({ content: `✅ <@&${i.values[0]}> ajouté.`, ephemeral: true });
            }
            if (i.customId === 'wlv_user') {
                await whitelist.addVocalUser(i.values[0]);
                return i.reply({ content: `✅ <@${i.values[0]}> ajouté.`, ephemeral: true });
            }
            if (i.customId === 'wlv_clear') {
                await whitelist.clear();
                return i.reply({ content: '🗑️ Vidée.', ephemeral: true });
            }
        });
    }
};
