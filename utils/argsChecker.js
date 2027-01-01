const { createEmbed } = require('./embed');

function checkArgs(message, args, required = 0, usage = '') {
    if (args.length < required) {
        message.reply({
            embeds: [createEmbed(
                '⚠️ Argument manquant',
                `Il manque un argument pour cette commande.\n\n**Syntaxe :** \`${usage}\`\n\n**Arguments requis :** ${required}\n**Fournis :** ${args.length}`
            )]
        });
        return false;
    }
    return true;
}

module.exports = { checkArgs };
