const { ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const { LogsConfig } = require('../utils/database');
const { isOwner } = require('../utils/ownerCheck');
const fs = require('fs');
const path = require('path');

const LOG_TYPES = [
    'messages', 'vocal', 'moderation', 'roles', 'channels',
    'permissions', 'invitations', 'tickets', 'members',
    'whitelist', 'audit', 'reaction'
];

module.exports = {
    name: 'setup',
    async execute(message) {
        if (!isOwner(message.member)) {
            return message.reply({ embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners du bot peuvent faire -setup.')] });
        }

        const confirmEmbed = createEmbed(
            '⚙️ Setup',
            'Cette commande va créer automatiquement :\n\n' +
            '• Catégories : Logs, Statistiques, Règlements, Tickets, Transcripts\n' +
            '• Salons de logs (12 types)\n' +
            '• Salons compteurs vocaux (personne ne pourra les rejoindre)\n' +
            '• Salons règlements serveur & staff\n' +
            '• Salons tickets, panel, logs tickets, transcripts\n\n' +
            'Tout sera configuré automatiquement. Confirmer ?'
        );

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('setup_confirm').setLabel('✅ Confirmer').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('setup_cancel').setLabel('❌ Annuler').setStyle(ButtonStyle.Danger)
        );

        const msg = await message.reply({ embeds: [confirmEmbed], components: [row] });
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });

            if (i.customId === 'setup_cancel') {
                return i.update({ embeds: [createEmbed('❌ Annulé', 'Setup annulé.')], components: [] });
            }

            if (i.customId === 'setup_confirm') {
                await i.update({ embeds: [createEmbed('⏳ Setup en cours...', 'Création des salons et configuration...')], components: [] });

                const guild = i.guild;
                const everyone = guild.roles.everyone;

                const mkCat = async (name) => {
                    const existing = guild.channels.cache.find(c => c.name === name && c.type === ChannelType.GuildCategory);
                    if (existing) return existing;
                    return guild.channels.create({ name, type: ChannelType.GuildCategory });
                };

                const catLogs = await mkCat('Logs');
                const catStats = await mkCat('Statistiques');
                const catRules = await mkCat('Règlements');
                const catTickets = await mkCat('Tickets');
                const catTranscripts = await mkCat('Transcripts');

                const logChannels = {};
                for (const type of LOG_TYPES) {
                    let ch = guild.channels.cache.find(c => c.name === `logs-${type}` && c.parentId === catLogs.id);
                    if (!ch) {
                        ch = await guild.channels.create({
                            name: `logs-${type}`,
                            type: ChannelType.GuildText,
                            parent: catLogs.id,
                            permissionOverwrites: [
                                { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
                                { id: guild.ownerId, allow: [PermissionFlagsBits.ViewChannel] }
                            ]
                        });
                    }
                    logChannels[type] = ch.id;
                    await LogsConfig.updateOne(
                        { guildId: guild.id, key: type },
                        { guildId: guild.id, key: type, channelId: ch.id },
                        { upsert: true }
                    );
                }

                const mkCounter = async (name) => {
                    let ch = guild.channels.cache.find(c => c.name === name && c.parentId === catStats.id);
                    if (ch) return ch;
                    return guild.channels.create({
                        name,
                        type: ChannelType.GuildVoice,
                        parent: catStats.id,
                        permissionOverwrites: [
                            { id: everyone.id, deny: [PermissionFlagsBits.Connect, PermissionFlagsBits.ViewChannel] }
                        ]
                    });
                };

                const chMembres = await mkCounter('👥 › Membres : 0');
                const chOnline = await mkCounter('🟢 › En ligne : 0');
                const chVocal = await mkCounter('🎙️ › En vocal : 0');

                const mkText = async (name, parent, privateOnlyOwner = false) => {
                    let ch = guild.channels.cache.find(c => c.name === name && c.parentId === parent.id);
                    if (ch) return ch;
                    return guild.channels.create({
                        name,
                        type: ChannelType.GuildText,
                        parent: parent.id,
                        permissionOverwrites: privateOnlyOwner
                            ? [{ id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] }]
                            : undefined
                    });
                };

                const chReglement = await mkText('reglement-serveur', catRules);
                const chReglementStaff = await mkText('reglement-staff', catRules, true);

                const chPanel = await mkText('ticket-panel', catTickets);
                const chTicketLogs = await mkText('ticket-logs', catTickets, true);
                const chTranscripts = await mkText('transcripts', catTranscripts, true);

                const configPath = path.join(__dirname, '..', 'config.json');
                let config = {};
                try { config = JSON.parse(fs.readFileSync(configPath, 'utf-8')); } catch {}

                config.compteurs = config.compteurs || {};
                config.compteurs.categorieId = catStats.id;
                config.compteurs.salons = {
                    membres: chMembres.id,
                    online: chOnline.id,
                    vocal: chVocal.id
                };

                config.reglement = config.reglement || {};
                config.reglement.channelId = chReglement.id;
                config.reglement.staffChannelId = chReglementStaff.id;

                config.ticket = config.ticket || {};
                config.ticket.panelChannelId = chPanel.id;
                config.ticket.logChannelId = chTicketLogs.id;
                config.ticket.transcriptChannelId = chTranscripts.id;

                fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');

                chMembres.setName(`👥 › Membres : ${guild.memberCount}`).catch(() => {});
                chOnline.setName(`🟢 › En ligne : ${guild.members.cache.filter(m => m.presence?.status !== 'offline').size}`).catch(() => {});
                chVocal.setName(`🎙️ › En vocal : ${guild.members.cache.filter(m => m.voice.channel).size}`).catch(() => {});

                const report = createEmbed(
                    '✅ Setup terminé',
                    `**Catégories créées :**\n` +
                    `• ${catLogs.name}\n• ${catStats.name}\n• ${catRules.name}\n• ${catTickets.name}\n• ${catTranscripts.name}\n\n` +
                    `**Logs :** ${LOG_TYPES.length} salons configurés\n` +
                    `**Compteurs :** ${chMembres} · ${chOnline} · ${chVocal}\n` +
                    `**Règlements :** ${chReglement} · ${chReglementStaff}\n` +
                    `**Tickets :** Panel ${chPanel} · Logs ${chTicketLogs} · Transcripts ${chTranscripts}\n\n` +
                    `Tout est enregistré automatiquement dans \`config.json\` et MongoDB.`
                );

                await i.editReply({ embeds: [report], components: [] });
            }
        });
    }
};
