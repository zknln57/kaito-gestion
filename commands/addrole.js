const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const hierarchy = require('../utils/hierarchy');

module.exports = {
    name: 'addrole',
    aliases: ['removerole', 'user'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();
        const target = message.mentions.members.first();
        if (!target) return message.reply('Mentionne un membre.');

        if (cmd === 'user') {
            return message.reply({ embeds: [createEmbed(`Profil de ${target.user.tag}`, `Rôles : ${target.roles.cache.map(r => r.name).join(', ')}`)] });
        }

        const roles = message.guild.roles.cache.filter(r => r.name !== '@everyone' && !r.managed && r.id !== message.guild.id).first(25);
        const select = new StringSelectMenuBuilder().setCustomId(`role_${cmd}_${target.id}`).setPlaceholder(cmd === 'removerole' ? 'Rôles à retirer' : 'Rôles à ajouter').setMinValues(1).setMaxValues(Math.min(roles.size, 25)).addOptions(roles.map(r => ({ label: r.name, value: r.id })));

        const msg = await message.reply({ embeds: [createEmbed('🎭 Gestion des rôles', `Cible : ${target}\nCoche les rôles puis valide.`)], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            if (cmd === 'removerole') await target.roles.remove(i.values).catch(() => {});
            else await target.roles.add(i.values).catch(() => {});
            await i.update({ embeds: [createEmbed('✅ Rôles mis à jour', `${target} · ${i.values.length} rôles.`)], components: [] });
        });
    }
};
