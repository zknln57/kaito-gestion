const { createEmbed } = require('../utils/embed');
const { WlBanUser, WlBanRole, WlStaffRole, WlVocalUser, WlVocalRole } = require('../utils/database');
const { isWhitelistManager } = require('../utils/ownerCheck');

module.exports = (client) => {
    client.on('interactionCreate', async (interaction) => {
        if (!interaction.isContextMenuCommand()) return;

        const target = interaction.targetMember || interaction.targetUser || interaction.targetRole;

        if (!isWhitelistManager(interaction.member)) {
            return interaction.reply({
                embeds: [createEmbed('❌ Accès refusé', 'Seuls les owners du bot peuvent gérer les whitelists.')],
                ephemeral: true
            });
        }

        if (interaction.commandName === 'WL Ban') {
            if (target.user) await WlBanUser.updateOne({ userId: target.id }, { userId: target.id }, { upsert: true });
            else await WlBanRole.updateOne({ roleId: target.id }, { roleId: target.id }, { upsert: true });
            return interaction.reply({ embeds: [createEmbed('🛡️ WL Ban', `${target} ajouté à la whitelist Ban.`)], ephemeral: true });
        }

        if (interaction.commandName === 'WL Staff Role') {
            await WlStaffRole.updateOne({ roleId: target.id }, { roleId: target.id }, { upsert: true });
            return interaction.reply({ embeds: [createEmbed('🛡️ WL Staff Role', `<@&${target.id}> ajouté aux rôles Staff.`)], ephemeral: true });
        }

        if (interaction.commandName === 'WL Vocal') {
            if (target.user) await WlVocalUser.updateOne({ userId: target.id }, { userId: target.id }, { upsert: true });
            else await WlVocalRole.updateOne({ roleId: target.id }, { roleId: target.id }, { upsert: true });
            return interaction.reply({ embeds: [createEmbed('🔊 WL Vocal', `${target} ajouté à la whitelist vocal.`)], ephemeral: true });
        }
    });
};
