const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, AttachmentBuilder } = require('discord.js');
const { createEmbed, createTicketEmbed } = require('../utils/embed');
const { Ticket, TicketMessage } = require('../utils/database');
const config = require('../config.json');

module.exports = {
    name: 'ticket',
    aliases: ['tickets', 'tk'],
    async execute(message, args, client) {
        const sub = args[0]?.toLowerCase();

        // ---------- PANEL ----------
        if (!sub || sub === 'panel') {
            const embed = createEmbed(
                `🎫 ${config.brand.name} — Tickets`,
                `Bienvenue dans le système de tickets **KAITO**.\n\n` +
                config.ticket.categories.map(c => `${c.emoji} **${c.label}**`).join('\n') +
                `\n\n**Limite : ${config.ticket.maxPerMember}/membre · ${config.ticket.maxPerCategory}/catégorie**`
            );

            const select = new StringSelectMenuBuilder()
                .setCustomId('ticket_open_select')
                .setPlaceholder('Choisir une catégorie...')
                .addOptions(config.ticket.categories.map(c => ({
                    label: c.label, value: c.id, emoji: c.emoji
                })));

            const ch = message.guild.channels.cache.get(config.ticket.panelChannelId) || message.channel;
            return ch.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
        }

        // ---------- CONFIG ----------
        if (sub === 'config') {
            const embed = createEmbed(
                `⚙️ ${config.brand.name} — Configuration Tickets`,
                `Limites : ${config.ticket.maxPerMember}/membre · ${config.ticket.maxPerCategory}/catégorie\n\n` +
                config.ticket.categories.map(c => `${c.emoji} **${c.label}** → <#${c.categoryId}> · <@&${c.staffRoleId}>`).join('\n')
            );

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('ticket_cfg_panel').setLabel('📌 Panel').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_cfg_logs').setLabel('📋 Logs').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('ticket_cfg_trans').setLabel('📄 Transcripts').setStyle(ButtonStyle.Secondary)
            );

            return message.reply({ embeds: [embed], components: [row] });
        }
    }
};

// ---------- INTERACTIONS TICKETS ----------
module.exports.handleInteraction = async (interaction, client) => {
    // Ouverture de ticket
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_open_select') {
        const cat = config.ticket.categories.find(c => c.id === interaction.values[0]);
        if (!cat) return interaction.reply({ content: 'Catégorie invalide.', ephemeral: true });

        const memberCount = await Ticket.countDocuments({ authorId: interaction.user.id, category: cat.id, status: 'open' });
        if (memberCount >= config.ticket.maxPerMember) {
            return interaction.reply({ content: `Limite de ${config.ticket.maxPerMember} tickets atteinte dans **${cat.label}**.`, ephemeral: true });
        }

        const catCount = await Ticket.countDocuments({ category: cat.id, status: 'open' });
        if (catCount >= config.ticket.maxPerCategory) {
            return interaction.reply({ content: `Catégorie **${cat.label}** pleine (${config.ticket.maxPerCategory} max).`, ephemeral: true });
        }

        const channel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.username.toLowerCase()}`,
            type: ChannelType.GuildText,
            parent: cat.categoryId,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
                { id: cat.staffRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
            ]
        });

        const ticketId = `T-${Date.now()}`;
        await Ticket.create({
            id: ticketId, channelId: channel.id, authorId: interaction.user.id,
            category: cat.id, status: 'open', createdAt: Date.now()
        });

        const embed = createTicketEmbed(`Ticket ${cat.label}`, `Bonjour ${interaction.user}, ticket ouvert.\nID : \`${ticketId}\``);
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`ticket_claim_${ticketId}`).setLabel('🛡️ Claim').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId(`ticket_close_${ticketId}`).setLabel('🔒 Fermer').setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId(`ticket_transcript_${ticketId}`).setLabel('📄 Transcript').setStyle(ButtonStyle.Secondary)
        );

        await channel.send({ content: `${interaction.user} <@&${cat.staffRoleId}>`, embeds: [embed], components: [row] });
        return interaction.reply({ content: `Ticket créé : ${channel}`, ephemeral: true });
    }

    // Boutons ticket
    if (interaction.isButton() && interaction.customId.startsWith('ticket_')) {
        const [, action, ticketId] = interaction.customId.split('_');
        const ticket = await Ticket.findOne({ id: ticketId }).lean();
        if (!ticket) return interaction.reply({ content: 'Ticket introuvable.', ephemeral: true });

        if (action === 'claim') {
            await Ticket.updateOne({ id: ticketId }, { claimedBy: interaction.user.id });
            return interaction.reply({ embeds: [createEmbed('🛡️ Claim', `${interaction.user} prend en charge.`)] });
        }

        if (action === 'close' || action === 'transcript') {
            const msgs = await TicketMessage.find({ ticketId }).sort({ timestamp: 1 }).lean();
            const content = msgs.map(m => `[${new Date(m.timestamp).toLocaleString('fr-FR')}] <@${m.authorId}> : ${m.content}`).join('\n') || 'Aucun message';
            const file = new AttachmentBuilder(Buffer.from(content, 'utf-8'), { name: `${ticketId}.txt` });
            const transCh = interaction.guild.channels.cache.get(config.ticket.transcriptChannelId);

            if (action === 'transcript') {
                return interaction.reply({ files: [file], ephemeral: true });
            }
            if (transCh) transCh.send({ embeds: [createEmbed('📄 Transcript', `Ticket \`${ticketId}\` fermé par ${interaction.user}`)], files: [file] });
            await Ticket.updateOne({ id: ticketId }, { status: 'closed', closedAt: Date.now() });
            await interaction.reply({ embeds: [createEmbed('🔒 Fermé', 'Ticket fermé, transcript envoyé.')] });
            setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
        }
    }
};
