const { createEmbed } = require('../utils/embed');
const { Todo } = require('../utils/database');

module.exports = {
    name: 'owner',
    aliases: ['todo', 'tos', 'audit', 'pingall'],
    async execute(message, args, client) {
        const cmd = message.content.slice(client.prefix.length).split(' ')[0].toLowerCase();

        if (cmd === 'todo') {
            const sub = args[0]?.toLowerCase();
            if (sub === 'add') {
                const texte = args.slice(1).join(' ') || 'Tâche';
                await Todo.create({ texte, done: 0, createdBy: message.author.id, createdAt: Date.now() });
                return message.reply({ embeds: [createEmbed('✅ Todo ajouté', texte)] });
            }
            if (sub === 'list') {
                const rows = await Todo.find().sort({ _id: -1 }).limit(10).lean();
                const desc = rows.map(r => `\`${r._id}\` ${r.done ? '✅' : '⬜'} ${r.texte}`).join('\n') || 'Aucune todo.';
                return message.reply({ embeds: [createEmbed('📝 Todo List', desc)] });
            }
            if (sub === 'clear') { await Todo.deleteMany({}); return message.reply('🧹 Todos supprimées.'); }
        }

        if (cmd === 'tos') return message.reply({ embeds: [createEmbed('📜 Terms of Service', 'En utilisant ce serveur, tu acceptes les règles.')] });
        if (cmd === 'pingall') return message.channel.send(message.guild.members.cache.filter(m => !m.user.bot).map(m => `<@${m.id}>`).join(' ').slice(0, 2000));
        if (cmd === 'audit') {
            const invites = await message.guild.invites.fetch();
            return message.reply({ embeds: [createEmbed('🔍 Audit Invitations', invites.map(i => `\`${i.code}\` par ${i.inviter?.tag || 'inconnu'} (${i.uses})`).join('\n') || 'Aucune.')] });
        }
    }
};
