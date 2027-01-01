const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const sanctionWhitelist = require('../utils/sanctionWhitelist');
const { isWhitelistManager } = require('../utils/ownerCheck');

module.exports = {
    name: 'wlsanction',
    async execute(message) {
        if (!isWhitelistManager(message.member)) {
            return message.reply({ embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners du bot peuvent gérer les whitelists.')] });
        }

        const { users, roles } = await sanctionWhitelist.getLists();
        const embed = createEmbed(
            '📋 Whitelist Sanctions',
            `Membres : ${users.map(id => `<@${id}>`).join(', ') || 'Aucun'}\nRôles : ${roles.map(id => `<@&${id}>`).join(', ') || 'Aucun'}`
        );

        const row1 = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('wls_role')
                .setPlaceholder('Ajouter rôle')
                .addOptions(message.guild.roles.cache.filter(r => r.name !== '@everyone').first(25).map(r => ({ label: r.name, value: r.id })))
        );

        const row2 = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('wls_user')
                .setPlaceholder('Ajouter membre')
                .addOptions(message.guild.members.cache.filter(m => !m.user.bot).first(25).map(m => ({ label: m.user.tag, value: m.id })))
        );

        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('wls_clear').setLabel('🗑️ Vider').setStyle(ButtonStyle.Danger)
        );

        const msg = await message.reply({ embeds: [embed], components: [row1, row2, row3] });
        const collector = msg.createMessageComponentCollector({ time: 120000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

            if (i.customId === 'wls_role') {
                await sanctionWhitelist.addRole(i.values[0]);
                return i.reply({ content: `✅ <@&${i.values[0]}> ajouté.`, ephemeral: true });
            }
            if (i.customId === 'wls_user') {
                await sanctionWhitelist.addUser(i.values[0]);
                return i.reply({ content: `✅ <@${i.values[0]}> ajouté.`, ephemeral: true });
            }
            if (i.customId === 'wls_clear') {
                await sanctionWhitelist.clear();
                return i.reply({ content: '🗑️ Vidée.', ephemeral: true });
            }
        });
    }
};
