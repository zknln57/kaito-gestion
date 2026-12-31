const { createEmbed } = require('../utils/embed');
const config = require('../config.json');

module.exports = {
    name: 'reglement',
    aliases: ['rules', 'staffrules'],
    async execute(message, args) {
        const sub = args[0]?.toLowerCase();
        if (sub === 'staff') {
            const embed = createEmbed(`📜 ${config.reglement.title} — Staff`, config.reglement.staffRules.map((r, i) => `**${i + 1}.** ${r}`).join('\n'));
            const ch = message.guild.channels.cache.get(config.reglement.staffChannelId) || message.channel;
            return ch.send({ embeds: [embed] });
        }
        const embed = createEmbed(`📜 ${config.reglement.title}`, config.reglement.rules.map((r, i) => `**${i + 1}.** ${r}`).join('\n'));
        const ch = message.guild.channels.cache.get(config.reglement.channelId) || message.channel;
        ch.send({ embeds: [embed] });
        message.reply('✅ Règlement envoyé.');
    }
};
