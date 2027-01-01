const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const permRoleManager = require('../utils/permRoleManager');
const permManager = require('../utils/permManager');
const { isOwner } = require('../utils/ownerCheck');

const LEVELS = Array.from({ length: 16 }, (_, i) => ({ level: i + 1, label: `Perm ${i + 1}` }));

module.exports = {
    name: 'perms',
    aliases: ['permissions', 'perm'],
    async execute(message, args, client) {
        const sub = args[0]?.toLowerCase();
        const guild = message.guild;

        // ================= CONFIG PANEL =================
        if (sub === 'config') {
            if (!isOwner(message.member)) {
                return message.reply({
                    embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners peuvent configurer les permissions.')]
                });
            }

            const buildEmbed = async () => {
                const permRoles = await permRoleManager.listAll(guild.id);
                const cmdConfigs = await permManager.listAll(guild.id);

                const fields = LEVELS.map(p => {
                    const roleData = permRoles.find(r => r.level === p.level);
                    const roles = roleData?.roleIds?.length
                        ? roleData.roleIds.map(id => `<@&${id}>`).join(', ')
                        : '❌ Aucun rôle';

                    const cmds = cmdConfigs.filter(c => c.level === p.level);
                    const cmdList = cmds.length
                        ? cmds.map(c => `\`${c.commandName}\``).join(', ')
                        : 'Aucune commande';

                    return {
                        name: p.label,
                        value: `**Rôles :** ${roles}\n**Commandes :** ${cmdList}`,
                        inline: false
                    };
                });

                return createEmbed(
                    '🔐 Configuration des Permissions',
                    '1️⃣ Choisis un niveau **Perm X**\n' +
                    '2️⃣ Sélectionne **un ou plusieurs rôles** pour ce niveau\n' +
                    '3️⃣ Sélectionne **les commandes** à associer à ce niveau\n' +
                    '4️⃣ Clique sur **💾 Enregistrer**\n\n' +
                    'Tu peux mettre plusieurs rôles par Perm (ex: 2 ou 3 rôles).',
                    fields
                );
            };

            const levelSelect = new StringSelectMenuBuilder()
                .setCustomId('permcfg_level')
                .setPlaceholder('1️⃣ Choisir un niveau (Perm X)')
                .addOptions(LEVELS.map(p => ({ label: p.label, value: String(p.level) })));

            const roleSelect = new StringSelectMenuBuilder()
                .setCustomId('permcfg_roles')
                .setPlaceholder('2️⃣ Choisir les rôles autorisés (plusieurs)')
                .setMinValues(0)
                .setMaxValues(25)
                .addOptions(guild.roles.cache.filter(r => r.name !== '@everyone').first(25).map(r => ({ label: r.name, value: r.id })));

            const cmdSelect = new StringSelectMenuBuilder()
                .setCustomId('permcfg_cmds')
                .setPlaceholder('3️⃣ Choisir les commandes liées à ce niveau')
                .setMinValues(0)
                .setMaxValues(25)
                .addOptions([...new Set(client.commands.values())].slice(0, 25).map(c => ({ label: c.name, value: c.name })));

            const row1 = new ActionRowBuilder().addComponents(levelSelect);
            const row2 = new ActionRowBuilder().addComponents(roleSelect);
            const row3 = new ActionRowBuilder().addComponents(cmdSelect);
            const row4 = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('permcfg_save').setLabel('💾 Enregistrer').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('permcfg_reset').setLabel('🗑️ Reset niveau').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('permcfg_resetall').setLabel('🧹 Reset tout').setStyle(ButtonStyle.Secondary)
            );

            const msg = await message.reply({ embeds: [await buildEmbed()], components: [row1, row2, row3, row4] });
            const collector = msg.createMessageComponentCollector({ time: 600000 });

            let selectedLevel = null;
            let selectedRoles = [];
            let selectedCmds = [];

            collector.on('collect', async (i) => {
                if (i.user.id !== message.author.id) {
                    return i.reply({ content: 'Pas pour toi.', ephemeral: true });
                }

                try {
                    if (i.isStringSelectMenu() && i.customId === 'permcfg_level') {
                        selectedLevel = parseInt(i.values[0]);
                        const existingRoles = await permRoleManager.getByLevel(guild.id, selectedLevel);
                        selectedRoles = existingRoles?.roleIds || [];
                        selectedCmds = (await permManager.listAll(guild.id))
                            .filter(c => c.level === selectedLevel)
                            .map(c => c.commandName);
                        return i.reply({
                            content: `Niveau : **Perm ${selectedLevel}**\nRôles actuels : ${selectedRoles.map(r => `<@&${r}>`).join(', ') || 'Aucun'}`,
                            ephemeral: true
                        });
                    }

                    if (i.isStringSelectMenu() && i.customId === 'permcfg_roles') {
                        if (!selectedLevel) return i.reply({ content: 'Sélectionne d\'abord un niveau.', ephemeral: true });
                        selectedRoles = i.values;
                        return i.reply({
                            content: `Rôles sélectionnés : ${selectedRoles.map(r => `<@&${r}>`).join(', ') || 'Aucun'}`,
                            ephemeral: true
                        });
                    }

                    if (i.isStringSelectMenu() && i.customId === 'permcfg_cmds') {
                        if (!selectedLevel) return i.reply({ content: 'Sélectionne d\'abord un niveau.', ephemeral: true });
                        selectedCmds = i.values;
                        return i.reply({
                            content: `Commandes : ${selectedCmds.map(c => `\`${c}\``).join(', ') || 'Aucune'}`,
                            ephemeral: true
                        });
                    }

                    if (i.isButton()) {
                        if (i.customId === 'permcfg_save') {
                            if (!selectedLevel) return i.reply({ content: 'Sélectionne un niveau.', ephemeral: true });

                            await permRoleManager.setRoles(guild.id, selectedLevel, selectedRoles);

                            const existingCmds = await permManager.listAll(guild.id);
                            for (const c of existingCmds) {
                                if (c.level === selectedLevel && !selectedCmds.includes(c.commandName)) {
                                    await permManager.removeConfig(guild.id, c.commandName);
                                }
                            }
                            for (const cmdName of selectedCmds) {
                                await permManager.setConfig(guild.id, cmdName, selectedLevel, selectedRoles);
                            }

                            await msg.edit({ embeds: [await buildEmbed()] });
                            return i.reply({ content: `✅ Perm ${selectedLevel} mise à jour.`, ephemeral: true });
                        }

                        if (i.customId === 'permcfg_reset') {
                            if (!selectedLevel) return i.reply({ content: 'Sélectionne un niveau.', ephemeral: true });
                            await permRoleManager.resetLevel(guild.id, selectedLevel);
                            for (const c of await permManager.listAll(guild.id)) {
                                if (c.level === selectedLevel) await permManager.removeConfig(guild.id, c.commandName);
                            }
                            await msg.edit({ embeds: [await buildEmbed()] });
                            return i.reply({ content: `🗑️ Perm ${selectedLevel} réinitialisée.`, ephemeral: true });
                        }

                        if (i.customId === 'permcfg_resetall') {
                            await permRoleManager.resetAll(guild.id);
                            await permManager.resetAll(guild.id);
                            await msg.edit({ embeds: [await buildEmbed()] });
                            return i.reply({ content: '🧹 Toutes les permissions réinitialisées.', ephemeral: true });
                        }
                    }
                } catch (e) {
                    console.error(e);
                    if (!i.replied) i.reply({ content: '❌ Erreur lors de la configuration.', ephemeral: true });
                }
            });
            return;
        }

        // ================= AFFICHAGE SIMPLE =================
        const permRoles = await permRoleManager.listAll(guild.id);
        const cmdConfigs = await permManager.listAll(guild.id);

        const fields = LEVELS.map(p => {
            const roleData = permRoles.find(r => r.level === p.level);
            const roles = roleData?.roleIds?.length
                ? roleData.roleIds.map(id => `<@&${id}>`).join(', ')
                : '❌ Aucun rôle';
            const cmds = cmdConfigs.filter(c => c.level === p.level);
            const cmdList = cmds.length ? cmds.map(c => `\`${c.commandName}\``).join(', ') : 'Aucune commande';
            return { name: p.label, value: `**Rôles :** ${roles}\n**Commandes :** ${cmdList}`, inline: false };
        });

        message.reply({
            embeds: [createEmbed(
                '🔐 Permissions & Rôles',
                'Utilise `-perms config` pour modifier la configuration.',
                fields
            )]
        });
    }
};
