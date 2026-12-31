const { createEmbed } = require('../utils/embed');
const { VocalPrivate } = require('../utils/database');

module.exports = {
    name: 'pv',
    async execute(message) {
        const vc = message.member.voice.channel;
        if (!vc) return message.reply({ embeds: [createEmbed('❌ Erreur', 'Tu dois être dans un vocal.')] });
        await vc.permissionOverwrites.edit(message.guild.roles.everyone, { Connect: false });
        await vc.permissionOverwrites.edit(message.author.id, { Connect: true, Speak: true });
        await VocalPrivate.updateOne({ channelId: vc.id }, { channelId: vc.id, ownerId: message.author.id, locked: 1 }, { upsert: true });
        message.reply({ embeds: [createEmbed('🔐 Vocal privé', `**${vc.name}** est privé. Les non-whitelistés restent en attente.`)] });
    }
};
