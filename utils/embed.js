const { EmbedBuilder } = require('discord.js');
const config = require('../config.json');

function createEmbed(title, description, fields = [], color = config.brand.color, image = null, thumbnail = null) {
    const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color)
        .setFooter({ text: config.brand.footer })
        .setTimestamp();

    if (fields.length) embed.addFields(fields);
    if (image) embed.setImage(image);
    if (thumbnail) embed.setThumbnail(thumbnail);

    return embed;
}

function createTicketEmbed(title, description, fields = [], color = config.brand.color) {
    return createEmbed(`🎫 ${title}`, description, fields, color);
}

module.exports = { createEmbed, createTicketEmbed };
