const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'autorole',
    async execute(message) {
        const embed = createEmbed('⚙️ Paramètres Autorole', 'Choisis la partie de l\'autorole à configurer.\n\n👇 Sélectionne ci-dessous :');
        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('autorole_member').setLabel('👤 Autorole membre').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('autorole_bot').setLabel('🤖 Autorole bot').setStyle(ButtonStyle.Primary)
        );
        message.reply({ embeds: [embed], components: [row1] });
    }
};
