const { createEmbed } = require('../utils/embed');
const config = require('../config.json');

module.exports = {
    name: 'compteur',
    async execute(message) {
        const guild = message.guild;
        const compteurs = [
            { label: 'Membres', value: guild.memberCount, salonId: config.compteurs.salons.membres },
            { label: 'En ligne', value: guild.members.cache.filter(m => m.presence?.status !== 'offline').size, salonId: config.compteurs.salons.online },
            { label: 'En vocal', value: guild.members.cache.filter(m => m.voice.channel).size, salonId: config.compteurs.salons.vocal }
        ];
        const desc = compteurs.map(c => `🟢 <#${c.salonId}> · ${c.label} : **${c.value}**`).join('\n');
        message.reply({ embeds: [createEmbed('📊 Compteurs', desc)] });
    }
};
