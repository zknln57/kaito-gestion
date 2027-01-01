const { ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'addrole',
    aliases: ['removerole', 'user'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();
        const target = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!target) return message.reply({ embeds: [createEmbed('❌ Erreur', 'Mentionne un membre.')] });

        if (cmd === 'user') {
            return message.reply({
                embeds: [createEmbed(`Profil de ${target.user.tag}`, `Rôles : ${target.roles.cache.map(r => r.name).join(', ') || 'Aucun'}`)]
            });
        }

        const roles = message.guild.roles.cache
            .filter(r => r.name !== '@everyone' && !r.managed && r.id !== message.guild.id && r.position < message.guild.members.me.roles.highest.position)
            .first(25);

        if (!roles.size) return message.reply({ embeds: [createEmbed('❌ Erreur', 'Aucun rôle assignable trouvé.')] });

        const select = new StringSelectMenuBuilder()
            .setCustomId(`role_${cmd}_${target.id}`)
            .setPlaceholder(cmd === 'removerole' ? 'Rôles à retirer' : 'Rôles à ajouter')
            .setMinValues(1)
            .setMaxValues(Math.min(roles.size, 25))
            .addOptions(roles.map(r => ({ label: r.name, value: r.id })));

        const msg = await message.reply({
            embeds: [createEmbed('🎭 Gestion des rôles', `Cible : ${target}\nCoche les rôles puis valide.`)],
            components: [new ActionRowBuilder().addComponents(select)]
        });

        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

            const roleIds = Array.isArray(i.values) ? i.values : [i.values];

            try {
                if (cmd === 'removerole') await target.roles.remove(roleIds);
                else await target.roles.add(roleIds);

                await i.update({
                    embeds: [createEmbed('✅ Rôles mis à jour', `${target} · ${roleIds.length} rôle(s) modifié(s).`)],
                    components: []
                });
            } catch (err) {
                console.error(err);
                await i.reply({ content: '❌ Impossible de modifier les rôles (permissions insuffisantes).', ephemeral: true });
            }
        });
    }
};
