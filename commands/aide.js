const { ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { createEmbed } = require('../utils/embed');

const CATALOG = {
    "Tickets": {
        emoji: "🎫",
        commands: {
            "ticket": {
                syntax: "-ticket | -ticket panel | -ticket config",
                description: "Ouvre le panneau de tickets ou sa configuration (salons panel/logs/transcripts, catégories).",
                params: "`panel` (affiche le panneau) · `config` (ouvre l'embed de configuration)",
                perms: "Gestion / Owner",
                examples: ["-ticket panel", "-ticket config"]
            }
        }
    },
    "Sanctions & Modération": {
        emoji: "🛡️",
        commands: {
            "sanctions": {
                syntax: "-sanctions [@membre|ID]",
                description: "Affiche l'historique et les sanctions actives d'un membre.",
                params: "@membre ou ID facultatif",
                perms: "Staff",
                examples: ["-sanctions @Denz"]
            },
            "avert": {
                syntax: "-avert @membre <raison>",
                description: "Ouvre un embed pour choisir le type d'avertissement (Facultatif / Derank 24h / BLR).",
                params: "@membre + raison obligatoires",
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
            "mute": {
                syntax: "-mute @membre|ID",
                description: "Ouvre un panel de motifs prédéfinis (spam, flood, insulte légère/grave, NSFW, contenu sexuel, attente de ban, etc.) avec durées de 5 min à 2h.",
                params: "@membre ou ID obligatoire",
                perms: "Staff (niveau > cible)",
                examples: ["-mute @Denz"]
            },
            "tempmute": {
                syntax: "-tempmute @membre|ID",
                description: "Alias de -mute.",
                params: "@membre ou ID obligatoire",
                perms: "Staff",
                examples: ["-tempmute @Denz"]
            },
            "unmute": {
                syntax: "-unmute @membre|ID",
                description: "Retire le mute d'un membre.",
                params: "@membre ou ID obligatoire",
                perms: "Staff",
                examples: ["-unmute @Denz"]
            },
            "blr": {
                syntax: "-blr @membre",
                description: "Blacklist des rôles : le membre ne pourra plus jamais les obtenir.",
                params: "@membre obligatoire",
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
                params: "@membre · raison facultative",
                perms: "Staff (niveau > cible)",
                examples: ["-ban @Denz raid"]
            },
            "kick": {
                syntax: "-kick @membre [raison]",
                description: "Expulse un membre.",
                params: "@membre · raison facultative",
                perms: "Staff (niveau > cible)",
                examples: ["-kick @Denz"]
            }
        }
    },
    "Vocal & PV": {
        emoji: "🔊",
        commands: {
            "pv": {
                syntax: "-pv",
                description: "Active le mode privé sur le vocal où tu te trouves. Seuls les whitelistés vocal rejoignent librement ; les autres restent en attente avec une demande envoyée à l'owner (boutons Accepter/Refuser).",
                params: "aucun",
                perms: "Tout le monde (owner du vocal)",
                examples: ["-pv"]
            },
            "move": {
                syntax: "-move @membre",
                description: "Déplace un membre dans ton salon vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-move @Denz"]
            },
            "vclock": {
                syntax: "-vclock",
                description: "Verrouille ton salon vocal pour @everyone.",
                params: "aucun",
                perms: "Owner du vocal / Staff",
                examples: ["-vclock"]
            },
            "vcunlock": {
                syntax: "-vcunlock",
                description: "Déverrouille ton salon vocal.",
                params: "aucun",
                perms: "Owner du vocal / Staff",
                examples: ["-vcunlock"]
            },
            "vckick": {
                syntax: "-vckick @membre",
                description: "Déconnecte un membre du vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-vckick @Denz"]
            },
            "vcmute": {
                syntax: "-vcmute @membre",
                description: "Mute un membre en vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-vcmute @Denz"]
            },
            "vcunmute": {
                syntax: "-vcunmute @membre",
                description: "Unmute un membre en vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-vcunmute @Denz"]
            },
            "vcdeafen": {
                syntax: "-vcdeafen @membre",
                description: "Deafen un membre en vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-vcdeafen @Denz"]
            },
            "vcundeafen": {
                syntax: "-vcundeafen @membre",
                description: "Undeafen un membre en vocal.",
                params: "@membre obligatoire",
                perms: "Staff",
                examples: ["-vcundeafen @Denz"]
            },
            "vcinfo": {
                syntax: "-vcinfo",
                description: "Liste tous les membres en vocal et leur salon.",
                params: "aucun",
                perms: "Staff",
                examples: ["-vcinfo"]
            }
        }
    },
    "Whitelists": {
        emoji: "📋",
        commands: {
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
            },
            "WL Ban (clic droit)": {
                syntax: "Clic droit sur membre/rôle → WL Ban",
                description: "Ajoute un membre ou un rôle à la whitelist ban (ne peut plus être banni).",
                params: "clic droit",
                perms: "Owner",
                examples: ["Clic droit → WL Ban"]
            },
            "WL Staff Role (clic droit)": {
                syntax: "Clic droit sur rôle → WL Staff Role",
                description: "Ajoute un rôle à la whitelist staff.",
                params: "clic droit",
                perms: "Owner",
                examples: ["Clic droit → WL Staff Role"]
            },
            "WL Vocal (clic droit)": {
                syntax: "Clic droit sur membre/rôle → WL Vocal",
                description: "Ajoute un membre ou un rôle à la whitelist vocal.",
                params: "clic droit",
                perms: "Owner",
                examples: ["Clic droit → WL Vocal"]
            }
        }
    },
    "Rôles & Hiérarchie": {
        emoji: "🎭",
        commands: {
            "addrole": {
                syntax: "-addrole @membre",
                description: "Ouvre un embed avec les rôles à cocher pour les ajouter au membre.",
                params: "@membre obligatoire",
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
                params: "rôle + niveau",
                perms: "Owner",
                examples: ["-stafflevel"]
            },
            "autorole": {
                syntax: "-autorole",
                description: "Ouvre l'embed pour définir les rôles automatiques des membres et des bots.",
                params: "boutons",
                perms: "Owner",
                examples: ["-autorole"]
            },
            "rankup": {
                syntax: "-rankup",
                description: "Affiche la hiérarchie PERM I → PERM V et les paliers messages/vocal.",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-rankup"]
            },
            "massroleadd": {
                syntax: "-massroleadd @role [bots]",
                description: "Ajoute un rôle en masse aux humains ou bots.",
                params: "@role · `bots` facultatif",
                perms: "Owner",
                examples: ["-massroleadd @Membre"]
            }
        }
    },
    "Logs & Historique": {
        emoji: "📋",
        commands: {
            "logs": {
                syntax: "-logs",
                description: "Ouvre l'embed de configuration des salons de logs (messages, vocal, modération, rôles, salons, permissions, invitations, tickets, membres, whitelist, audit, réaction).",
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
            "stats": {
                syntax: "-stats | -vc",
                description: "Affiche les statistiques du serveur (membres, en ligne, vocal, boosts).",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-stats", "-vc"]
            }
        }
    },
    "Salons & Permissions": {
        emoji: "📁",
        commands: {
            "renew": {
                syntax: "-renew",
                description: "Recrée le salon actuel à l'identique.",
                params: "aucun",
                perms: "Staff",
                examples: ["-renew"]
            },
            "clear": {
                syntax: "-clear <nombre> [@membre]",
                description: "Supprime des messages dans le salon (optionnellement d'un membre précis).",
                params: "nombre + @membre facultatif",
                perms: "Staff",
                examples: ["-clear 50", "-clear 20 @Denz"]
            },
            "hide": {
                syntax: "-hide [#salon]",
                description: "Masque un salon pour @everyone.",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-hide", "-hide #général"]
            },
            "unhide": {
                syntax: "-unhide [#salon]",
                description: "Rend un salon visible pour @everyone.",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-unhide"]
            },
            "lock": {
                syntax: "-lock [#salon]",
                description: "Verrouille un salon pour @everyone.",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-lock"]
            },
            "unlock": {
                syntax: "-unlock [#salon]",
                description: "Déverrouille un salon pour @everyone.",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-unlock"]
            },
            "slowmode": {
                syntax: "-slowmode <secondes>",
                description: "Règle le mode lent du salon.",
                params: "secondes (0-21600)",
                perms: "Staff",
                examples: ["-slowmode 10"]
            },
            "perms": {
                syntax: "-perms [#salon]",
                description: "Ouvre le panneau de configuration des permissions d'un salon par rôle (Autoriser / Refuser / Reset).",
                params: "#salon facultatif",
                perms: "Staff",
                examples: ["-perms", "-perms #général"]
            },
            "helpall": {
                syntax: "-helpall",
                description: "Liste brute de toutes les commandes chargées.",
                params: "aucun",
                perms: "Staff",
                examples: ["-helpall"]
            }
        }
    },
    "Owner & Outils": {
        emoji: "👑",
        commands: {
            "todo": {
                syntax: "-todo add <texte> | list | clear",
                description: "Gère la todo list du serveur.",
                params: "sous-commande",
                perms: "Owner",
                examples: ["-todo add Vérifier", "-todo list"]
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
                params: "type",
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
                description: "Envoie le règlement serveur ou staff en embed.",
                params: "`staff` facultatif",
                perms: "Owner / Gestion",
                examples: ["-reglement", "-reglement staff"]
            }
        }
    },
    "Giveaway": {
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
    },
    "Utilitaires": {
        emoji: "🔧",
        commands: {
            "ping": {
                syntax: "-ping",
                description: "Affiche la latence du bot et de l'API Discord.",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-ping"]
            },
            "serverinfo": {
                syntax: "-serverinfo",
                description: "Affiche les informations du serveur.",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-serverinfo"]
            },
            "userinfo": {
                syntax: "-userinfo [@membre]",
                description: "Affiche le profil d'un membre.",
                params: "@membre facultatif",
                perms: "Tout le monde",
                examples: ["-userinfo @Denz"]
            },
            "avatar": {
                syntax: "-avatar [@membre]",
                description: "Affiche l'avatar d'un membre.",
                params: "@membre facultatif",
                perms: "Tout le monde",
                examples: ["-avatar @Denz"]
            },
            "banner": {
                syntax: "-banner [@membre]",
                description: "Affiche la bannière d'un membre.",
                params: "@membre facultatif",
                perms: "Tout le monde",
                examples: ["-banner @Denz"]
            },
            "snipe": {
                syntax: "-snipe",
                description: "Affiche le dernier message supprimé dans le salon.",
                params: "aucun",
                perms: "Staff",
                examples: ["-snipe"]
            },
            "remind": {
                syntax: "-remind <durée> <texte>",
                description: "Programme un rappel.",
                params: "durée (10m, 1h, 2d) + texte",
                perms: "Tout le monde",
                examples: ["-remind 10m Pause"]
            },
            "poll": {
                syntax: "-poll <question>",
                description: "Crée un sondage Oui/Non.",
                params: "question obligatoire",
                perms: "Tout le monde",
                examples: ["-poll Nouveau logo ?"]
            },
            "roleinfo": {
                syntax: "-roleinfo @role",
                description: "Affiche les informations d'un rôle.",
                params: "@role ou ID",
                perms: "Tout le monde",
                examples: ["-roleinfo @Membre"]
            },
            "channelinfo": {
                syntax: "-channelinfo [#salon]",
                description: "Affiche les informations d'un salon.",
                params: "#salon facultatif",
                perms: "Tout le monde",
                examples: ["-channelinfo #général"]
            },
            "nick": {
                syntax: "-nick [@membre] <pseudo>",
                description: "Change le pseudo d'un membre.",
                params: "@membre facultatif + pseudo",
                perms: "Staff",
                examples: ["-nick @Denz Nouveau"]
            },
            "dm": {
                syntax: "-dm @membre <message>",
                description: "Envoie un MP à un membre.",
                params: "@membre + message",
                perms: "Staff",
                examples: ["-dm @Denz Bonjour"]
            },
            "uptime": {
                syntax: "-uptime",
                description: "Affiche le temps de fonctionnement du bot.",
                params: "aucun",
                perms: "Tout le monde",
                examples: ["-uptime"]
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

        const msg = await message.reply({
            embeds: [mainEmbed],
            components: [new ActionRowBuilder().addComponents(catSelect)]
        });

        const collector = msg.createMessageComponentCollector({ time: 300000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== message.author.id) {
                return i.reply({ content: 'Ce menu n\'est pas pour toi.', ephemeral: true });
            }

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

                const back = new ButtonBuilder()
                    .setCustomId('help_back')
                    .setLabel('⬅️ Catégories')
                    .setStyle(ButtonStyle.Secondary);

                await i.update({
                    embeds: [catEmbed],
                    components: [
                        new ActionRowBuilder().addComponents(cmdSelect),
                        new ActionRowBuilder().addComponents(back)
                    ]
                });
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

                const back = new ButtonBuilder()
                    .setCustomId(`help_backcat_${catName}`)
                    .setLabel('⬅️ Retour catégorie')
                    .setStyle(ButtonStyle.Secondary);

                await i.update({
                    embeds: [cmdEmbed],
                    components: [new ActionRowBuilder().addComponents(back)]
                });
            }

            if (i.isButton() && i.customId === 'help_back') {
                await i.update({
                    embeds: [mainEmbed],
                    components: [new ActionRowBuilder().addComponents(catSelect)]
                });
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

                const back = new ButtonBuilder()
                    .setCustomId('help_back')
                    .setLabel('⬅️ Catégories')
                    .setStyle(ButtonStyle.Secondary);

                await i.update({
                    embeds: [catEmbed],
                    components: [
                        new ActionRowBuilder().addComponents(cmdSelect),
                        new ActionRowBuilder().addComponents(back)
                    ]
                });
            }
        });
    }
};
