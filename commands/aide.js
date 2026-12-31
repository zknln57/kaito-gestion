const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'aide',
    aliases: ['help'],
    async execute(message, args, client) {
        const cats = [
            { label: 'Tickets', value: 'ticket', emoji: '🎫' },
            { label: 'Logs & Historique', value: 'logs', emoji: '📋' },
            { label: 'Modération & Sanctions', value: 'mod', emoji: '🛡️' },
            { label: 'Vocal & PV', value: 'vocal', emoji: '🔊' },
            { label: 'Rôles & Hiérarchie', value: 'roles', emoji: '🎭' }
        ];

        const embed = createEmbed(
            '📖 Aide — Kaito gestion',
            `**Préfixe :** \`${client.prefix}\`\n\nSélectionne une catégorie ci-dessous pour voir ses commandes.\n\n` +
            cats.map(c => `${c.emoji} **${c.label}**`).join('\n')
        );

        const select = new StringSelectMenuBuilder()
            .setCustomId('aide_cat')
            .setPlaceholder('Choisir une catégorie...')
            .addOptions(cats);

        const msg = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 300000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            const cat = i.values[0];
            let text = '';

            if (cat === 'ticket') text = '**-ticket** / **-ticket panel** : Ouvre le panneau de tickets.\n**-ticket config** : Configure les salons et catégories.';
            if (cat === 'logs') text = '**-logs** : Configure les salons de logs.\n**/history @membre** : Voir l\'historique d\'un membre.';
            if (cat === 'mod') text = '**-avert @membre <raison>** : Avertissement typé (facultatif / derank24h / blr).\n**-blr @membre** / **-unblr @membre** : Blacklist rang.\n**-avertissements [@membre]** : Voir les warns.\n**-derank @membre** : Panel derank.';
            if (cat === 'vocal') text = '**-pv** : Active le vocal privé.\n**-wlvocal** : Whitelist vocal (embed).\n**-wlsanction** : Whitelist sanctions (embed).';
            if (cat === 'roles') text = '**-addrole @membre** / **-removerole @membre** : Rôles à cocher.\n**-stafflevel** : Configurer la hiérarchie staff.\n**-reglement** : Envoyer le règlement.';

            await i.update({ embeds: [createEmbed('📖 Aide', text)], components: [] });
        });
    }
};
