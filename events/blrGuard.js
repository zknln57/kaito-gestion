const warnings = require('../utils/warnings');
const { createEmbed } = require('../utils/embed');

module.exports = (client) => {
    // Empêche l'attribution d'un rôle blacklisté (BLR)
    client.on('guildMemberUpdate', async (oldMember, newMember) => {
        const added = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));

        for (const [, role] of added) {
            if (await warnings.isRoleBlocked(newMember.id, role.id)) {
                await newMember.roles.remove(role).catch(() => {});
                newMember.send({
                    embeds: [createEmbed('🚫 Rôle bloqué', `Le rôle **${role.name}** t'est interdit (BLR actif).`)]
                }).catch(() => {});
            }
        }
    });

    // Vérifie les avertissements expirés (derank 24h)
    setInterval(async () => {
        const expired = await warnings.checkExpired();
        for (const w of expired) {
            await warnings.remove(w._id);
        }
    }, 300000);
};
