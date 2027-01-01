const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');

const PERMISSIONS_MAP = [
    { level: 1, label: 'Perm 1', commands: ['-aide', '-help', '-perms', '-serveurinfo', '-userinfo', '-ping', '-uptime'] },
    { level: 2, label: 'Perm 2', commands: ['-find', '-mutelist', '-pic', '-vc', '-vcinfo', '-stats'] },
    { level: 3, label: 'Perm 3', commands: ['-serveurinfo', '-tempmute', '-unmute', '-mute'] },
    { level: 4, label: 'Perm 4', commands: ['-baninfo', '-sanctions'] },
    { level: 5, label: 'Perm 5', commands: ['-snipe'] },
    { level: 6, label: 'Perm 6', commands: ['-blinfo'] },
    { level: 7, label: 'Perm 7', commands: ['-blr'] },
    { level: 8, label: 'Perm 8', commands: ['-nick'] },
    { level: 9, label: 'Perm 9', commands: ['-move', '-unhide', '-hide'] },
    { level: 10, label: 'Perm 10', commands: ['-addrole', '-removerole'] },
    { level: 11, label: 'Perm 11', commands: ['-lock', '-unlock', '-hide', '-unhide', '-renew'] },
    { level: 12, label: 'Perm 12', commands: ['-avert'] },
    { level: 13, label: 'Perm 13', commands: ['-user', '-userinfo'] },
    { level: 14, label: 'Perm 14', commands: ['-blr'] },
    { level: 15, label: 'Perm 15', commands: ['-derank', '-rank', '-clear'] },
    { level: 16, label: 'Perm 16', commands: ['-renew', '-setup'] }
];

module.exports = {
    name: 'perms',
    aliases: ['permissions', 'perm'],
    async execute(message) {
        const fields = PERMISSIONS_MAP.map(p => ({
            name: p.label,
            value: p.commands.map(c => `\`${c}\``).join(', '),
            inline: false
        }));

        const embed = createEmbed(
            '🔐 Permissions liées aux commandes',
            'Voici les différentes permissions ainsi que les commandes accessibles.',
            fields
        );

        message.reply({ embeds: [embed] });
    }
};
