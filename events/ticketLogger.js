const { Ticket, TicketMessage } = require('../utils/database');

module.exports = (client) => {
    client.on('messageCreate', async (msg) => {
        if (!msg.guild || msg.author.bot) return;

        const ticket = await Ticket.findOne({ channelId: msg.channel.id, status: 'open' }).lean();
        if (!ticket) return;

        await TicketMessage.create({
            ticketId: ticket.id,
            authorId: msg.author.id,
            content: msg.content,
            timestamp: Date.now()
        });
    });
};
