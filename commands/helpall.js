const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'helpall',
    async execute(message, args, client) {
        const unique = [...new Set(client.commands.values())]
            .map(c => c.name)
            .filter(Boolean)
            .sort();

        const list = unique.map(c => `\`-${c}\``).join(', ') || 'Aucune commande';

        message.reply({
            embeds: [createEmbed('📚 Toutes les commandes', list)]
        });
    }
};
