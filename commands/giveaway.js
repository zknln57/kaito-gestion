const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'giveaway',
    aliases: ['gw'],
    async execute(message, args) {
        const prize = args.join(' ') || 'Un prix mystère';
        const embed = createEmbed('🎉 GIVEAWAY', `Prix : **${prize}**\nRéagissez avec 🎉 pour participer !`);
        const msg = await message.channel.send({ embeds: [embed] });
        await msg.react('🎉');
        setTimeout(async () => {
            const fetched = await msg.fetch();
            const reaction = fetched.reactions.cache.get('🎉');
            const users = await reaction.users.fetch();
            const participants = users.filter(u => !u.bot);
            if (participants.size === 0) return message.channel.send('Aucun participant.');
            const winner = participants.random();
            message.channel.send({ embeds: [createEmbed('🎉 Gagnant !', `Félicitations <@${winner.id}> ! Tu as gagné **${prize}**`)] });
        }, 60000);
    }
};
