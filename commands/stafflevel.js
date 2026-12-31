const { ActionRowBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');
const hierarchy = require('../utils/hierarchy');

module.exports = {
    name: 'stafflevel',
    aliases: ['hierarchie'],
    async execute(message) {
        const levels = await hierarchy.listLevels();
        const desc = levels.map(l => `<@&${l.roleId}> → niveau **${l.level}** (${l.label || 'sans label'})`).join('\n') || 'Aucun niveau configuré.';
        const embed = createEmbed('🏛️ Hiérarchie Staff', `Définis les niveaux de chaque rôle staff :\n\n${desc}`);
        const select = new StringSelectMenuBuilder().setCustomId('stafflevel_role').setPlaceholder('Choisir un rôle').addOptions(message.guild.roles.cache.filter(r => r.name !== '@everyone' && !r.managed).first(25).map(r => ({ label: r.name, value: r.id })));

        const msg = await message.reply({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
        const collector = msg.createMessageComponentCollector({ time: 120000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Pas pour toi.', ephemeral: true });
            if (i.isStringSelectMenu()) {
                const roleId = i.values[0];
                const modal = new ModalBuilder().setCustomId(`stafflevel_modal_${roleId}`).setTitle('Niveau du rôle');
                const input = new TextInputBuilder().setCustomId('level').setLabel('Niveau (1-999)').setStyle(TextInputStyle.Short).setRequired(true);
                modal.addComponents(new ActionRowBuilder().addComponents(input));
                await i.showModal(modal);
            }
        });
    },

    async handleModal(interaction) {
        const roleId = interaction.customId.replace('stafflevel_modal_', '');
        const level = parseInt(interaction.fields.getTextInputValue('level')) || 0;
        await hierarchy.setLevel(roleId, level, `Niveau ${level}`);
        await interaction.reply({ embeds: [createEmbed('✅ Niveau défini', `<@&${roleId}> → niveau **${level}**`)], ephemeral: true });
    }
};
