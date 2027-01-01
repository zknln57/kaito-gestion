const { createEmbed } = require('../utils/embed');
const { logEvent } = require('../utils/logger');

module.exports = {
    name: 'hide',
    aliases: ['unhide'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();
        const ch = message.mentions.channels.first() || message.channel;
        const everyone = message.guild.roles.everyone;

        if (cmd === 'hide') {
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false });
            await logEvent(message.guild, {
                type: 'channels',
                action: 'hide',
                actorId: message.author.id,
                targetId: ch.id,
                targetName: ch.name
            });
            return message.reply({
                embeds: [createEmbed('🙈 Salon caché', `${ch} est maintenant masqué pour @everyone.`)]
            });
        }

        await ch.permissionOverwrites.edit(everyone, { ViewChannel: true });
        await logEvent(message.guild, {
            type: 'channels',
            action: 'unhide',
            actorId: message.author.id,
            targetId: ch.id,
            targetName: ch.name
        });
        message.reply({
            embeds: [createEmbed('👁️ Salon visible', `${ch} est maintenant visible pour @everyone.`)]
        });
    }
};
