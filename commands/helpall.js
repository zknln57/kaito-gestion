const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'helpall',
    async execute(message, args, client) {
        // Récupère uniquement les commandes uniques (sans les alias)
        const uniqueCommands = [...new Set(client.commands.values())]
            .map(c => c.name)
            .filter(Boolean)
            .sort();

        const list = uniqueCommands.map(c => `\`${c}\``).join(', ') || 'Aucune commande';

        message.reply({
            embeds: [createEmbed('📚 Toutes les commandes', list)]
        });
    }
};
