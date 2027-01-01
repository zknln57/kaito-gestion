const { createEmbed } = require('../utils/embed');
const permManager = require('../utils/permManager');

module.exports = {
    name: 'helpall',
    async execute(message, args, client) {
        const member = message.member;
        if (!member) return;

        const uniqueCommands = [...new Set(client.commands.values())]
            .filter(c => c && c.name)
            .sort((a, b) => a.name.localeCompare(b.name));

        const allowed = [];
        for (const cmd of uniqueCommands) {
            try {
                if (await permManager.isAllowed(member, cmd.name)) allowed.push(cmd.name);
            } catch { /* ignore */ }
        }

        if (allowed.length === 0) {
            return message.reply({
                embeds: [createEmbed(
                    '🚫 Aucune permission',
                    `Tu n'as **aucune commande accessible** avec tes rôles actuels.\n\nContacte un owner pour obtenir une permission.`
                )]
            });
        }

        const fields = [];
        const chunkSize = 25;
        for (let i = 0; i < allowed.length; i += chunkSize) {
            fields.push({
                name: i === 0 ? '✅ Commandes accessibles' : `✅ Suite ${i / chunkSize + 1}`,
                value: allowed.slice(i, i + chunkSize).map(c => `\`-${c}\``).join(', '),
                inline: false
            });
        }

        message.reply({
            embeds: [createEmbed(
                `📚 Commandes accessibles — ${member.user.tag}`,
                `**${allowed.length}** commande(s) accessible(s) sur ${uniqueCommands.length}.`,
                fields
            )]
        });
    }
};
