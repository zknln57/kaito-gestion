const { createEmbed } = require('../utils/embed');

module.exports = {
    name: 'helpall',
    async execute(message, args, client) {
        const PERMISSIONS = [
            { label: 'Perm 1', cmds: ['aide', 'help', 'perms', 'ping', 'uptime'] },
            { label: 'Perm 2', cmds: ['find', 'mutelist', 'vc', 'vcinfo', 'stats'] },
            { label: 'Perm 3', cmds: ['mute', 'tempmute', 'unmute', 'serverinfo'] },
            { label: 'Perm 4', cmds: ['sanctions'] },
            { label: 'Perm 5', cmds: ['snipe'] },
            { label: 'Perm 6', cmds: ['blinfo'] },
            { label: 'Perm 7', cmds: ['blr'] },
            { label: 'Perm 8', cmds: ['nick'] },
            { label: 'Perm 9', cmds: ['move', 'hide', 'unhide'] },
            { label: 'Perm 10', cmds: ['addrole', 'removerole'] },
            { label: 'Perm 11', cmds: ['lock', 'unlock', 'renew'] },
            { label: 'Perm 12', cmds: ['avert'] },
            { label: 'Perm 13', cmds: ['user', 'userinfo'] },
            { label: 'Perm 14', cmds: ['blr'] },
            { label: 'Perm 15', cmds: ['derank', 'rank', 'clear'] },
            { label: 'Perm 16', cmds: ['renew', 'setup'] }
        ];

        const fields = PERMISSIONS.map(p => ({
            name: p.label,
            value: p.cmds.map(c => `\`-${c}\``).join(', '),
            inline: false
        }));

        message.reply({
            embeds: [createEmbed('📚 Toutes les permissions & commandes', 'Chaque niveau de permission et les commandes qui y sont liées.', fields)]
        });
    }
};
