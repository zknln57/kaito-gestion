const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'helpall',
    async execute(message, args, client) {
        const list = client.commands.map(c => `\`${c.name}\``).join(', ');
        message.reply({
            embeds: [createEmbed('📚 Toutes les commandes', list || 'Aucune')]
        });
    }
};
