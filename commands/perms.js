const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const permManager = require('../utils/permManager');
const { isOwner } = require('../utils/ownerCheck');

const PERMISSIONS_MAP = Array.from({ length: 16 }, (_, i) => ({ level: i + 1, label: `Perm ${i + 1}` }));

module.exports = {
    name: 'perms',
    aliases: ['permissions', 'perm'],
    async execute(message, args, client) {
        const sub = args[0]?.toLowerCase();
        const guild = message.guild;

        if (sub === 'config') {
            if (!isOwner(message.member)) {
                return message.reply({ embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners peuvent configurer les permissions.')] });
            }

            const buildEmbed = async () => {
                const configs = await permManager.listAll(guild.id);
                const fields = PERMISSIONS_MAP.map(p => {
                    const cmds = configs.filter(c => c.level === p.level);
                    const value = cmds.length
                        ? cmds.map(c => `\`${c.commandName}\` → ${c.roleIds.map(r => `<@&${r}>`).join(', ') || 'Aucun rôle'}`).join('\n')
                        : 'Aucune commande configurée.';
                    return { name: p.label, value, inline: false };
                });
                return createEmbed('🔐 Configuration des Permissions', 'Choisis une commande, un niveau de permission et les rôles autorisés.', fields);
            };

            const cmdSelect = new StringSelectMenuBuilder()
                .setCustomId('perms_cmd')
                .setPlaceholder('Choisir une commande')
                .addOptions([...new Set(client.commands.values())].slice(0, 25).map(c => ({ label: c.name, value: c.name })));

            const levelSelect = new StringSelectMenuBuilder()
                .setCustomId('perms_level')
                .setPlaceholder('Choisir une permission (Perm X)')
                .addOptions(PERMISSIONS_MAP.map(p => ({ label: p.label, value: String(p.level) })));

            const roleSelect = new StringSelectMenuBuilder()
                .setCustomId('perms_roles')
                .setPlaceholder('Choisir les rôles autorisés')
                .setMinValues(0).setMaxValues(25)
                .addOptions(guild.roles.cache.filter(r => r.name !== '@everyone').first(25).map(r => ({ label: r.name, value: r.id })));

            const row1 = new ActionRowBuilder().addComponents(cmdSelect);
            const row2 = new ActionRowBuilder().addComponents(levelSelect);
            const row3 = new ActionRowBuilder().addComponents(roleSelect);
            const row4 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('perms_save').setLabel('💾 Enregistrer').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('perms_remove').setLabel('🗑️ Retirer').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('perms_reset').setLabel('🔄 Reset').setStyle(ButtonStyle.Secondary)
            );

            const msg = await message.reply({ embeds: [await buildEmbed()], components: [row1, row2, row3, row4] });
            const collector = msg.createMessageComponentCollector({ time: 300000 });

            let selectedCmd = null, selectedLevel = null, selectedRoles = [];

            collector.on('collect', async (i) => {
                if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

                if (i.isStringSelectMenu() && i.customId === 'perms_cmd') {
                    selectedCmd = i.values[0];
                    return i.reply({ content: `Commande sélectionnée : \`${selectedCmd}\``, ephemeral: true });
                }
                if (i.isStringSelectMenu() && i.customId === 'perms_level') {
                    selectedLevel = parseInt(i.values[0]);
                    return i.reply({ content: `Permission sélectionnée : **Perm ${selectedLevel}**`, ephemeral: true });
                }
                if (i.isStringSelectMenu() && i.customId === 'perms_roles') {
                    selectedRoles = i.values;
                    return i.reply({ content: `Rôles sélectionnés : ${selectedRoles.map(r => `<@&${r}>`).join(', ') || 'Aucun'}`, ephemeral: true });
                }

                if (i.isButton()) {
                    if (!selectedCmd || !selectedLevel) {
                        return i.reply({ content: 'Sélectionne une commande et une permission d\'abord.', ephemeral: true });
                    }
                    if (i.customId === 'perms_save') {
                        await permManager.setConfig(guild.id, selectedCmd, selectedLevel, selectedRoles);
                        await msg.edit({ embeds: [await buildEmbed()] });
                        return i.reply({ content: `✅ \`${selectedCmd}\` → Perm ${selectedLevel} enregistré.`, ephemeral: true });
                    }
                    if (i.customId === 'perms_remove') {
                        await permManager.removeConfig(guild.id, selectedCmd);
                        await msg.edit({ embeds: [await buildEmbed()] });
                        return i.reply({ content: `🗑️ Config retirée pour \`${selectedCmd}\`.`, ephemeral: true });
                    }
                    if (i.customId === 'perms_reset') {
                        selectedCmd = null; selectedLevel = null; selectedRoles = [];
                        return i.reply({ content: '🔄 Sélection réinitialisée.', ephemeral: true });
                    }
                }
            });
            return;
        }

        // Affichage simple de l'état actuel
        const configs = await permManager.listAll(guild.id);
        const fields = PERMISSIONS_MAP.map(p => {
            const cmds = configs.filter(c => c.level === p.level);
            const value = cmds.length
                ? cmds.map(c => `\`${c.commandName}\` → ${c.roleIds.map(r => `<@&${r}>`).join(', ') || 'Aucun rôle'}`).join('\n')
                : 'Aucune commande configurée.';
            return { name: p.label, value, inline: false };
        });

        message.reply({
            embeds: [createEmbed('🔐 Permissions configurées', 'Utilise `-perms config` pour modifier la configuration.', fields)]
        });
    }
};
