const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const whitelist = require('../utils/whitelist');
const { VocalPrivate, VocalRequest } = require('../utils/database');

module.exports = (client) => {
    client.on('voiceStateUpdate', async (oldS, newS) => {
        const member = newS.member;
        const newCh = newS.channel;
        if (!member || !newCh || oldS.channel) return;

        const data = await VocalPrivate.findOne({ channelId: newCh.id }).lean();
        if (!data || data.locked === 0) return;

        if (data.ownerId === member.id) return;
        if (await whitelist.isVocalWhitelisted(member)) return;
        if (member.permissions.has('ManageChannels')) return;

        // Le membre reste dans le vocal en attente, PAS de kick
        const reqDoc = await VocalRequest.create({
            channelId: newCh.id,
            userId: member.id,
            status: 'pending'
        });

        const owner = newCh.guild.members.cache.get(data.ownerId);
        if (!owner) return;

        const embed = createEmbed(
            '🔔 Demande d\'accès vocal',
            `${member} souhaite rejoindre **${newCh.name}**.\nIl reste en attente dans le vocal. Accepte ou refuse ci-dessous.`
        );

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`vocal_accept_${reqDoc._id}_${member.id}_${newCh.id}`)
                .setLabel('✅ Accepter')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`vocal_refuse_${reqDoc._id}_${member.id}_${newCh.id}`)
                .setLabel('❌ Refuser')
                .setStyle(ButtonStyle.Danger)
        );

        owner.send({ embeds: [embed], components: [row] }).catch(() => {});
    });
};
