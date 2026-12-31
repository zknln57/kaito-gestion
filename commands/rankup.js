const { createEmbed } = require('../utils/embed');
const config = require('../config.json');

module.exports = {
    name: 'rankup',
    aliases: ['permslist', 'hierarchie'],
    async execute(message) {
        const fields = config.rankup.roles.map(r => ({
            name: `<@&${r.id}>`,
            value: `➜ ${r.messages} messages ou ${Math.floor(r.vocal / 3600)}h de vocal`,
            inline: false
        }));
        message.reply({ embeds: [createEmbed('📈 Hiérarchie & Rank-Up', 'Réclame ton rank up dans un ticket **Gestion Staff**.', fields)] });
    }
};
