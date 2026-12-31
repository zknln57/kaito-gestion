const { createEmbed } = require('../utils/embed');
const whitelist = require('../utils/whitelist');
const { VocalRequest } = require('../utils/database');

module.exports = (client) => {
    client.on('interactionCreate', async (interaction) => {
        if (!interaction.isButton()) return;
        if (!interaction.customId.startsWith('vocal_accept_') && !interaction.customId.startsWith('vocal_refuse_')) return;

        const parts = interaction.customId.split('_');
        const action = parts[1];
        const requestId = parts[2];
        const userId = parts[3];
        const channelId = parts[4];

        const member = interaction.guild.members.cache.get(userId) || await interaction.guild.members.fetch(userId).catch(() => null);
        const channel = interaction.guild.channels.cache.get(channelId);
        if (!member || !channel) return interaction.reply({ content: 'Membre ou salon introuvable.', ephemeral: true });

        if (action === 'accept') {
            await channel.permissionOverwrites.edit(member.id, { Connect: true });
            await whitelist.addVocalUser(member.id);
            await VocalRequest.updateOne({ _id: requestId }, { status: 'accepted' });
            await interaction.update({
                embeds: [createEmbed('✅ Accepté', `${member} a été accepté dans **${channel.name}**.`)],
                components: []
            });
        } else {
            await member.voice.disconnect().catch(() => {});
            await VocalRequest.updateOne({ _id: requestId }, { status: 'refused' });
            await interaction.update({
                embeds: [createEmbed('❌ Refusé', `${member} a été refusé et retiré du vocal.`)],
                components: []
            });
        }
    });
};
