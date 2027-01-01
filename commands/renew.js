const { createEmbed } = require('../utils/embed');
const { logEvent } = require('../utils/logger');

module.exports = {
    name: 'renew',
    aliases: ['recreate'],
    async execute(message) {
        const ch = message.channel;
        const cloned = await ch.clone();
        await cloned.setPosition(ch.position).catch(() => {});
        await ch.delete().catch(() => {});

        await logEvent(message.guild, {
            type: 'channels',
            action: 'renew',
            actorId: message.author.id,
            targetId: ch.id,
            targetName: ch.name
        });

        cloned.send({
            embeds: [createEmbed('🔄 Salon renouvelé', `Le salon **${ch.name}** a été recréé à l'identique.`)]
        }).catch(() => {});
    }
};
