const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'stats',
    aliases: ['vc'],
    async execute(message) {
        const guild = message.guild;
        const online = guild.members.cache.filter(m => m.presence?.status !== 'offline').size;
        const vocal = guild.members.cache.filter(m => m.voice.channel).size;
        const boosts = guild.premiumSubscriptionCount || 0;
        message.reply({ embeds: [createEmbed('Statistiques 🌸 KAITO', `*Membres :* **${guild.memberCount}** 👨‍💻\n*En Ligne :* **${online}** 🌐\n*En Vocal :* **${vocal}** 🔊\n*Boosts :* **${boosts}** 🔺`)] });
    }
};
