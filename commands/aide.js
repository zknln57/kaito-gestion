const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');

const CATALOG = {
    "Tickets": {
        emoji: "🎫",
        commands: {
            "ticket": {
                syntax: "-ticket | -ticket panel | -ticket config",
                description: "Ouvre le panneau de tickets ou sa configuration.",
                params: "`panel` (affiche le panneau) · `config` (ouvre l'embed de configuration)",
                perms: "Gestion / Owner",
                examples: ["-ticket panel", "-ticket config"]
            },
            "ticket config": {
                syntax: "-ticket config",
                description: "Configure les salons panel/logs/transcripts et les catégories de tickets.",
                params: "Boutons dans l'embed : Panel, Logs, Transcripts",
                perms: "Owner / Gestion",
                examples: ["-ticket config"]
            }
        }
    },
    "Modération": {
        emoji: "🛡️",
        commands: {
            "avert": {
                syntax: "-avert @membre <raison>",
                description: "Ouvre un embed pour choisir le type d'avertissement (Facultatif / Derank 24h / BLR).",
                params: "@membre obligatoire · raison obligatoire",
                perms: "Staff (niveau > cible)",
                examples: ["-avert @Denz spam"]
            },
            "avertissements": {
                syntax: "-avertissements [@membre]",
                description: "Affiche les avertissements actifs d'un membre.",
                params: "@membre facultatif",
                perms: "Staff",
                examples: ["-avertissements @Denz"]
            },
            "blr": {
                syntax: "-blr @membre",
                description: "Blacklist des rôles : le membre ne pourra plus jamais les obtenir.",
                params: "@membre obligatoire · sélection des rôles dans l'embed",
                perms: "Staff (niveau > cible)",
                examples: ["-blr @Denz"]
            },
            "unblr": {
                syntax: "-unblr @membre",
                description: "Retire la blacklist rang d'un membre.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-unblr @Denz"]
            },
            "derank": {
                syntax: "-derank @membre",
                description: "Ouvre le panneau derank interactif (sélection des rôles / tout retirer).",
                params: "@membre obligatoire",
                perms: "Staff (niveau > cible)",
                examples: ["-derank @Denz"]
            },
            "ban": {
                syntax: "-ban @membre [raison]",
                description: "Bannit un membre (soumis à la whitelist sanctions).",
                params: "@membre obligatoire · raison facultative",
                perms: "Staff (niveau > cible)",
                examples: ["-ban @Denz raid"]
            },
            "kick": {
                syntax: "-kick @membre [raison]",
                description: "Expulse un membre.",
                params: "@membre obligatoire · raison facultative",
                perms: "Staff (niveau > cible)",
                examples: ["-kick @Denz"]
            },
            "mute / tempmute": {
                syntax: "-mute @membre [durée] | -tempmute @membre <durée>",
                description: "Rend muet un membre (timeout Discord).",
                params: "@membre obligatoire · durée facultative",
                perms: "Staff",
                examples: ["-tempmute @Denz 10m"]
            },
            "clear": {
                syntax: "-clear <nombre>",
                description: "Supprime un nombre de messages dans le salon.",
                params: "nombre entre 1 et 100",
                perms: "Staff",
                examples: ["-clear 50"]
            },
            "lock / unlock": {
                syntax: "-lock [#salon] | -unlock [#salon]",
                description: "Verrouille ou déverrouille un salon pour @everyone.",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-lock #général"]
            }
        }
    },
    "Vocal & Whitelist": {
        emoji: "🔊",
        commands: {
            "pv": {
                syntax: "-pv",
                description: "Active le mode privé sur le vocal où tu te trouves. Seuls les whitelistés vocal rejoignent librement ; les autres restent en attente et une demande est envoyée à l'owner (boutons Accepter/Refuser).",
                params: "aucun (tu dois être dans un vocal)",
                perms: "Tout le monde (owner du vocal)",
                examples: ["-pv"]
            },
            "wlvocal": {
                syntax: "-wlvocal",
                description: "Ouvre l'embed de whitelist vocal avec menus de sélection de rôles/membres.",
                params: "menus dans l'embed",
                perms: "Staff",
                examples: ["-wlvocal"]
            },
            "wlsanction": {
                syntax: "-wlsanction",
                description: "Ouvre l'embed de whitelist sanctions (protège du ban/derank).",
                params: "menus dans l'embed",
                perms: "Owner",
                examples: ["-wlsanction"]
            }
        }
    },
    "Rôles & Hiérarchie": {
        emoji: "🎭",
        commands: {
            "addrole": {
                syntax: "-addrole @membre",
                description: "Ouvre un embed avec les rôles à cocher pour les ajouter au membre.",
                params: "@membre obligatoire · sélection multi dans le menu",
                perms: "Staff (rôle < au sien)",
                examples: ["-addrole @Denz"]
            },
            "removerole": {
                syntax: "-removerole @membre",
                description: "Ouvre un embed avec les rôles à cocher pour les retirer.",
                params: "@membre obligatoire",
                perms: "Staff (rôle < au sien)",
                examples: ["-removerole @Denz"]
            },
            "user": {
                syntax: "-user [@membre]",
                description: "Affiche le profil et les rôles d'un membre.",
                params: "@membre facultatif",
                perms: "Tout le monde",
                examples: ["-user @Denz"]
            },
            "stafflevel": {
                syntax: "-stafflevel",
                description: "Configure les niveaux hiérarchiques des rôles staff (modal).",
                params: "sélection du rôle + niveau dans le modal",
                perms: "Owner",
                examples: ["-stafflevel"]
            },
            "autorole": {
                syntax: "-autorole",
                description: "Ouvre l'embed pour définir les rôles automatiques des membres et des bots.",
                params: "boutons dans l'embed",
                perms: "Owner",
                examples: ["-autorole"]
            },
            "rankup": {
                syntax: "-rankup",
                description: "Affiche la hiérarchie PERM I → PERM V et les paliers messages/vocal.",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-rankup"]
            }
        }
    },
    "Logs & Historique": {
        emoji: "📋",
        commands: {
            "logs": {
                syntax: "-logs",
                description: "Ouvre l'embed de configuration des salons de logs.",
                params: "menus dans l'embed",
                perms: "Owner",
                examples: ["-logs"]
            },
            "history": {
                syntax: "/history @membre | -history @membre",
                description: "Affiche l'historique complet d'un membre avec filtres (scope, type, rôle, période, pagination).",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-history @Denz", "/history @Denz"]
            }
        }
    },
    "Statistiques": {
        emoji: "📊",
        commands: {
            "compteur": {
                syntax: "-compteur",
                description: "Ouvre l'embed des compteurs serveur (membres, en ligne, en vocal).",
                params: "aucun",
                perms: "Owner",
                examples: ["-compteur"]
            },
            "stats / vc": {
                syntax: "-stats | -vc",
                description: "Affiche les statistiques du serveur (membres, en ligne, en vocal, boosts).",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-stats", "-vc"]
            }
        }
    },
    "Owner & Outils": {
        emoji: "👑",
        commands: {
            "todo": {
                syntax: "-todo add <texte> | list | clear",
                description: "Gère la todo list du serveur.",
                params: "sous-commande obligatoire",
                perms: "Owner",
                examples: ["-todo add Vérifier les tickets", "-todo list"]
            },
            "tos": {
                syntax: "-tos",
                description: "Envoie le message Terms of Service.",
                params: "aucun",
                perms: "Owner",
                examples: ["-tos"]
            },
            "pingall": {
                syntax: "-pingall",
                description: "Ping tous les membres du serveur.",
                params: "aucun",
                perms: "Owner",
                examples: ["-pingall"]
            },
            "audit": {
                syntax: "-audit auditinvites",
                description: "Audit des invitations actives.",
                params: "type d'audit",
                perms: "Owner",
                examples: ["-audit auditinvites"]
            }
        }
    },
    "Règlement": {
        emoji: "📜",
        commands: {
            "reglement": {
                syntax: "-reglement | -reglement staff",
                description: "Envoie le règlement serveur ou le règlement staff en embed.",
                params: "`staff` facultatif",
                perms: "Owner / Gestion",
                examples: ["-reglement", "-reglement staff"]
            }
        }
    },
    "Giveaway & Chat": {
        emoji: "🎉",
        commands: {
            "giveaway": {
                syntax: "-giveaway <prix>",
                description: "Lance un giveaway avec réaction 🎉 et tirage automatique.",
                params: "prix obligatoire",
                perms: "Staff",
                examples: ["-giveaway Nitro"]
            }
        }
    }
};

module.exports = {
    name: 'aide',
    aliases: ['help', 'h'],
    async execute(message, args, client) {
        const mainEmbed = createEmbed(
            '📖 Aide — Kaito gestion',
            `**Préfixe :** \`${client.prefix}\`\n\nSélectionne une catégorie ci-dessous pour voir toutes ses commandes.\n\n` +
            Object.entries(CATALOG).map(([cat, data]) => `${data.emoji} **${cat}** · ${Object.keys(data.commands).length} commandes`).join('\n')
        );

        const catSelect = new StringSelectMenuBuilder()
            .setCustomId('help_category')
            .setPlaceholder('Choisir une catégorie...')
            .addOptions(Object.entries(CATALOG).map(([cat, data]) => ({
                label: cat,
                value: cat,
                emoji: data.emoji
            })));

        const msg = await message.reply({ embeds: [mainEmbed], components: [new ActionRowBuilder().addComponents(catSelect)] });
        const collector = msg.createMessageComponentCollector({ time: 300000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) return i.reply({ content: 'Ce menu n\'est pas pour toi.', ephemeral: true });

            if (i.isStringSelectMenu() && i.customId === 'help_category') {
                const catName = i.values[0];
                const cat = CATALOG[catName];

                const catEmbed = createEmbed(
                    `${cat.emoji} ${catName}`,
                    `**${Object.keys(cat.commands).length} commandes dans cette catégorie.**\n\n` +
                    Object.keys(cat.commands).map(c => `• \`${c}\``).join('\n') +
                    `\n\nSélectionne une commande ci-dessous pour voir son fonctionnement détaillé.`
                );

                const cmdSelect = new StringSelectMenuBuilder()
                    .setCustomId(`help_command_${catName}`)
                    .setPlaceholder('Choisir une commande...')
                    .addOptions(Object.keys(cat.commands).map(cmd => ({ label: cmd, value: cmd })));

                const back = new ButtonBuilder().setCustomId('help_back').setLabel('⬅️ Catégories').setStyle(ButtonStyle.Secondary);

                await i.update({ embeds: [catEmbed], components: [new ActionRowBuilder().addComponents(cmdSelect), new ActionRowBuilder().addComponents(back)] });
            }

            if (i.isStringSelectMenu() && i.customId.startsWith('help_command_')) {
                const catName = i.customId.replace('help_command_', '');
                const cmdName = i.values[0];
                const cmd = CATALOG[catName].commands[cmdName];

                const cmdEmbed = createEmbed(
                    `📘 ${cmdName}`,
                    `**Syntaxe :** \`${cmd.syntax}\`\n\n` +
                    `**Description :** ${cmd.description}\n\n` +
                    `**Paramètres :** ${cmd.params}\n\n` +
                    `**Permissions :** ${cmd.perms}\n\n` +
                    `**Exemples :**\n${cmd.examples.map(e => `\`${e}\``).join('\n')}`
                );

                const back = new ButtonBuilder().setCustomId(`help_backcat_${catName}`).setLabel('⬅️ Retour catégorie').setStyle(ButtonStyle.Secondary);
                await i.update({ embeds: [cmdEmbed], components: [new ActionRowBuilder().addComponents(back)] });
            }

            if (i.isButton() && i.customId === 'help_back') {
                await i.update({ embeds: [mainEmbed], components: [new ActionRowBuilder().addComponents(catSelect)] });
            }

            if (i.isButton() && i.customId.startsWith('help_backcat_')) {
                const catName = i.customId.replace('help_backcat_', '');
                const cat = CATALOG[catName];
                const catEmbed = createEmbed(
                    `${cat.emoji} ${catName}`,
                    `**${Object.keys(cat.commands).length} commandes.**\n\n` +
                    Object.keys(cat.commands).map(c => `• \`${c}\``).join('\n')
                );
                const cmdSelect = new StringSelectMenuBuilder()
                    .setCustomId(`help_command_${catName}`)
                    .setPlaceholder('Choisir une commande...')
                    .addOptions(Object.keys(cat.commands).map(cmd => ({ label: cmd, value: cmd })));
                const back = new ButtonBuilder().setCustomId('help_back').setLabel('⬅️ Catégories').setStyle(ButtonStyle.Secondary);
                await i.update({ embeds: [catEmbed], components: [new ActionRowBuilder().addComponents(cmdSelect), new ActionRowBuilder().addComponents(back)] });
            }
        });
    }
};
