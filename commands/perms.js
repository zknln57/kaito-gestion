const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { logEvent } = require('../utils/logger');

const PERMS_LIST = [
    { label: 'Voir le salon', value: 'ViewChannel' },
    { label: 'Envoyer des messages', value: 'SendMessages' },
    { label: 'Joindre des fichiers', value: 'AttachFiles' },
    { label: 'Intégrer des liens', value: 'EmbedLinks' },
    { label: 'Gérer le salon', value: 'ManageChannels' },
    { label: 'Gérer les messages', value: 'ManageMessages' },
    { label: 'Mentionner @everyone', value: 'MentionEveryone' },
    { label: 'Se connecter en vocal', value: 'Connect' },
    { label: 'Parler en vocal', value: 'Speak' },
    { label: 'Mute en vocal', value: 'MuteMembers' }
];

module.exports = {
    name: 'perms',
    aliases: ['permissions', 'perm'],
    async execute(message, args) {
        const ch = message.mentions.channels.first() || message.channel;
        const roles = message.guild.roles.cache.filter(r => r.name !== '@everyone').first(25);

        const roleSelect = new StringSelectMenuBuilder()
            .setCustomId('perms_role')
            .setPlaceholder('Choisir un rôle')
            .addOptions(roles.map(r => ({ label: r.name, value: r.id })));

        const permSelect = new StringSelectMenuBuilder()
            .setCustomId('perms_perm')
            .setPlaceholder('Choisir une permission')
            .addOptions(PERMS_LIST);

        const row1 = new ActionRowBuilder().addComponents(roleSelect);
        const row2 = new ActionRowBuilder().addComponents(permSelect);
        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('perms_allow').setLabel('✅ Autoriser').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('perms_deny').setLabel('❌ Refuser').setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId('perms_reset').setLabel('🧹 Reset').setStyle(ButtonStyle.Secondary)
        );

        const embed = createEmbed(
            '🔐 Panneau Permissions',
            `Salon cible : ${ch}\n\nSélectionne un rôle puis une permission, et clique sur Autoriser / Refuser / Reset.`
        );

        const msg = await message.reply({ embeds: [embed], components: [row1, row2, row3] });
        const collector = msg.createMessageComponentCollector({ time: 300000 });

        let selectedRole = null;
        let selectedPerm = null;

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) {
                return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            }

            if (i.isStringSelectMenu() && i.customId === 'perms_role') {
                selectedRole = i.values[0];
                return i.reply({ content: `Rôle sélectionné : <@&${selectedRole}>`, ephemeral: true });
            }

            if (i.isStringSelectMenu() && i.customId === 'perms_perm') {
                selectedPerm = i.values[0];
                return i.reply({ content: `Permission sélectionnée : \`${selectedPerm}\``, ephemeral: true });
            }

            if (i.isButton()) {
                if (!selectedRole || !selectedPerm) {
                    return i.reply({ content: 'Sélectionne un rôle et une permission d\'abord.', ephemeral: true });
                }

                if (i.customId === 'perms_allow') {
                    await ch.permissionOverwrites.edit(selectedRole, { [selectedPerm]: true });
                    await logEvent(message.guild, {
                        type: 'permissions',
                        action: 'allow',
                        actorId: message.author.id,
                        targetId: ch.id,
                        targetName: ch.name,
                        content: `${selectedPerm} autorisée pour <@&${selectedRole}>`
                    });
                    return i.reply({ content: `✅ ${selectedPerm} autorisée pour <@&${selectedRole}>`, ephemeral: true });
                }

                if (i.customId === 'perms_deny') {
                    await ch.permissionOverwrites.edit(selectedRole, { [selectedPerm]: false });
                    await logEvent(message.guild, {
                        type: 'permissions',
                        action: 'deny',
                        actorId: message.author.id,
                        targetId: ch.id,
                        targetName: ch.name,
                        content: `${selectedPerm} refusée pour <@&${selectedRole}>`
                    });
                    return i.reply({ content: `❌ ${selectedPerm} refusée pour <@&${selectedRole}>`, ephemeral: true });
                }

                if (i.customId === 'perms_reset') {
                    await ch.permissionOverwrites.edit(selectedRole, { [selectedPerm]: null });
                    await logEvent(message.guild, {
                        type: 'permissions',
                        action: 'reset',
                        actorId: message.author.id,
                        targetId: ch.id,
                        targetName: ch.name,
                        content: `${selectedPerm} réinitialisée pour <@&${selectedRole}>`
                    });
                    return i.reply({ content: `🧹 ${selectedPerm} réinitialisée pour <@&${selectedRole}>`, ephemeral: true });
                }
            }
        });
    }
};
