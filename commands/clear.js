const { createEmbed } = require('../utils/embed');
const { checkArgs } = require('../utils/argsChecker');
const { logEvent } = require('../utils/logger');

module.exports = {
    name: 'clear',
    aliases: ['purge'],
    async execute(message, args, client) {
        if (!checkArgs(message, args, 1, `${client.prefix}clear <nombre> [@membre]`)) return;

        const amount = parseInt(args[0]);
        if (isNaN(amount) || amount < 1 || amount > 100) {
            return message.reply('Entre **1 et 100**.');
        }

        const target = message.mentions.members.first();

        let messages = await message.channel.messages.fetch({ limit: amount });
        if (target) messages = messages.filter(m => m.author.id === target.id);

        await message.channel.bulkDelete(messages, true).catch(() => {});

        await logEvent(message.guild, {
            type: 'messages',
            action: 'bulk_delete',
            actorId: message.author.id,
            targetId: message.channel.id,
            targetName: message.channel.name,
            content: `${messages.size} messages supprimés${target ? ` de ${target.user.tag}` : ''}`
        });

        const reply = await message.channel.send({
            embeds: [createEmbed('🧹 Clear', `${messages.size} messages supprimés${target ? ` de ${target}` : ''}.`)]
        });
        setTimeout(() => reply.delete().catch(() => {}), 3000);
    }
};
