require('dotenv').config();
require('./server');

const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const { initDB } = require('./utils/database');
const { createEmbed } = require('./utils/embed');
const sanctionWhitelist = require('./utils/sanctionWhitelist');
const banWhitelist = require('./utils/banWhitelist');
const quota = require('./utils/quota');
const hierarchy = require('./utils/hierarchy');
const { logEvent } = require('./utils/logger');
const { isOwner } = require('./utils/ownerCheck');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildPresences
    ]
});

client.commands = new Collection();
client.prefix = process.env.PREFIX || '-';

// ---------- Chargement automatique des commandes ----------
for (const file of fs.readdirSync('./commands')) {
    if (!file.endsWith('.js')) continue;
    const cmd = require(`./commands/${file}`);
    if (cmd.name) client.commands.set(cmd.name, cmd);
    if (cmd.aliases) cmd.aliases.forEach(a => client.commands.set(a, cmd));
}

const OWNER_COMMANDS = ['owner', 'stafflevel', 'autorole', 'wlsanction', 'wlvocal', 'massroleadd', 'reglement', 'setup'];

// ---------- Ready ----------
client.once('clientReady', async () => {
    await initDB();
    console.log('✅ DB MongoDB connectée');
    console.log(`✅ ${client.user.tag} en ligne`);

    try {
        await client.application.commands.set([
            {
                name: 'history',
                type: 1,
                description: 'Historique d\'un membre',
                options: [{ name: 'membre', description: 'Cible', type: 6, required: true }]
            },
            { name: 'WL Ban', type: 2 },
            { name: 'WL Ban', type: 3 },
            { name: 'WL Staff Role', type: 3 },
            { name: 'WL Vocal', type: 2 },
            { name: 'WL Vocal', type: 3 },
            { name: 'Ban', type: 2 },
            { name: 'Derank', type: 2 }
        ]);
        console.log('✅ Slash & context menus enregistrés');
    } catch (e) {
        console.error('Erreur enregistrement commandes :', e);
    }

    // ---------- Compteurs automatiques (toutes les 5 min) ----------
    const updateCounters = () => {
        const config = require('./config.json');
        for (const guild of client.guilds.cache.values()) {
            const { membres, online, vocal } = config.compteurs?.salons || {};
            const chM = guild.channels.cache.get(membres);
            const chO = guild.channels.cache.get(online);
            const chV = guild.channels.cache.get(vocal);

            if (chM) chM.setName(`👥 › Membres : ${guild.memberCount}`).catch(() => {});
            if (chO) chO.setName(`🟢 › En ligne : ${guild.members.cache.filter(m => m.presence?.status !== 'offline').size}`).catch(() => {});
            if (chV) chV.setName(`🎙️ › En vocal : ${guild.members.cache.filter(m => m.voice.channel).size}`).catch(() => {});
        }
    };
    updateCounters();
    setInterval(updateCounters, 5 * 60 * 1000);
});

// ---------- Messages + stats ----------
client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    try {
        const { Stats } = require('./utils/database');
        const row = await Stats.findOne({ userId: message.author.id });
        if (!row) await Stats.create({ userId: message.author.id, messages: 1 });
        else await Stats.updateOne({ userId: message.author.id }, { $inc: { messages: 1 } });
    } catch (e) { console.error(e); }

    if (!message.content.startsWith(client.prefix)) return;

    const args = message.content.slice(client.prefix.length).trim().split(/ +/);
    const name = args.shift().toLowerCase();
    const cmd = client.commands.get(name);
    if (!cmd) return;

    if (OWNER_COMMANDS.includes(name) && !isOwner(message.member)) {
        return message.reply({ embeds: [createEmbed('❌ Accès refusé', 'Commande réservée aux owners du bot.')] });
    }

    try {
        await cmd.execute(message, args, client);
    } catch (e) {
        console.error(e);
        message.reply({ embeds: [createEmbed('⚠️ Erreur', 'Une erreur est survenue.')] }).catch(() => {});
    }
});

// ---------- Slash commands ----------
client.on('interactionCreate', async (interaction) => {
    if (interaction.isChatInputCommand()) {
        const cmd = client.commands.get(interaction.commandName);
        if (!cmd) return;
        try {
            await cmd.execute(null, [], client, interaction);
        } catch (e) {
            console.error(e);
            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({ embeds: [createEmbed('⚠️ Erreur', 'Une erreur est survenue.')], ephemeral: true }).catch(() => {});
            }
        }
    }
});

// ---------- Tickets & modals ----------
client.on('interactionCreate', async (interaction) => {
    try {
        const ticket = require('./commands/ticket');
        if (ticket.handleInteraction) await ticket.handleInteraction(interaction, client);

        if (interaction.isModalSubmit() && interaction.customId.startsWith('stafflevel_modal_')) {
            const cmd = client.commands.get('stafflevel');
            if (cmd?.handleModal) await cmd.handleModal(interaction);
        }
    } catch (e) { console.error(e); }
});

// ---------- Context menus (Ban / Derank) avec quota + whitelists ----------
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isContextMenuCommand()) return;
    if (!['Ban', 'Derank'].includes(interaction.commandName)) return;

    const target = interaction.targetMember;
    if (!target) return;

    // Vérifier si la cible est protégée par la WL Ban
    if (await banWhitelist.isWhitelisted(target)) {
        return interaction.reply({ embeds: [createEmbed('❌ Interdit', `${target} est protégé par la WL Ban.`)], ephemeral: true });
    }

    // Vérifier si l'auteur est dans la WL Sanction (passe-droit quota)
    if (!(await sanctionWhitelist.isWhitelisted(interaction.member))) {
        const res = await quota.checkAndWarn(interaction.member.id);
        if (res.derank) {
            await interaction.member.roles.set([]);
            await logEvent(interaction.guild, {
                type: 'moderation', action: 'derank_auto',
                actorId: null, targetId: interaction.member.id,
                targetName: interaction.member.user.tag,
                content: 'Quota de sanctions hors whitelist dépassé'
            });
            return interaction.reply({
                embeds: [createEmbed('⛔ Derank auto', 'Quota dépassé : tous tes rôles ont été retirés.')],
                ephemeral: true
            });
        }
        return interaction.reply({
            embeds: [createEmbed('⚠️ Warn', `Action hors whitelist (${res.used}/${res.max}). Prochain dépassement = derank total.`)],
            ephemeral: true
        });
    }

    const check = await hierarchy.canSanction(interaction.member, target);
    if (!check.ok) return interaction.reply({ embeds: [createEmbed('❌ Interdit', check.reason)], ephemeral: true });

    if (interaction.commandName === 'Ban') {
        await interaction.guild.members.ban(target.id);
        await logEvent(interaction.guild, { type: 'moderation', action: 'ban', actorId: interaction.user.id, targetId: target.id, targetName: target.user.tag });
        return interaction.reply({ embeds: [createEmbed('🔨 Ban', `${target} banni.`)], ephemeral: true });
    }
    if (interaction.commandName === 'Derank') {
        await target.roles.set([]);
        await logEvent(interaction.guild, { type: 'moderation', action: 'derank', actorId: interaction.user.id, targetId: target.id, targetName: target.user.tag });
        return interaction.reply({ embeds: [createEmbed('🛡️ Derank', `${target} derank (tous rôles).`)], ephemeral: true });
    }
});

// ---------- Events ----------
require('./events/universalLogs')(client);
require('./events/ticketLogger')(client);
require('./events/voiceGuard')(client);
require('./events/contextMenu')(client);
require('./events/interactions')(client);
require('./events/blrGuard')(client);

// ---------- Handlers globaux ----------
process.on('unhandledRejection', (err) => console.error('Unhandled Rejection:', err));
process.on('uncaughtException', (err) => console.error('Uncaught Exception:', err));

client.login(process.env.DISCORD_TOKEN);
