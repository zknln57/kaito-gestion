const mongoose = require('mongoose');

async function initDB() {
    await mongoose.connect(process.env.MONGO_URL);
    console.log('✅ MongoDB connecté');
}

const Stats = mongoose.model('Stats', new mongoose.Schema({ userId: String, messages: { type: Number, default: 0 }, vocal: { type: Number, default: 0 } }));
const Ticket = mongoose.model('Ticket', new mongoose.Schema({ id: String, channelId: String, authorId: String, category: String, status: { type: String, default: 'open' }, claimedBy: String, createdAt: Number, closedAt: Number }));
const TicketMessage = mongoose.model('TicketMessage', new mongoose.Schema({ ticketId: String, authorId: String, content: String, timestamp: Number }));
const UniversalLog = mongoose.model('UniversalLog', new mongoose.Schema({ guildId: String, type: String, action: String, actorId: String, targetId: String, targetName: String, content: String, timestamp: Number }));
const Invitation = mongoose.model('Invitation', new mongoose.Schema({ userId: String, count: { type: Number, default: 0 }, invitedBy: String }));
const Todo = mongoose.model('Todo', new mongoose.Schema({ texte: String, done: { type: Number, default: 0 }, createdBy: String, createdAt: Number }));
const Config = mongoose.model('Config', new mongoose.Schema({ guildId: String, key: String, value: String }));
const WlBanUser = mongoose.model('WlBanUser', new mongoose.Schema({ userId: String }));
const WlBanRole = mongoose.model('WlBanRole', new mongoose.Schema({ roleId: String }));
const WlStaffRole = mongoose.model('WlStaffRole', new mongoose.Schema({ roleId: String }));
const WlVocalUser = mongoose.model('WlVocalUser', new mongoose.Schema({ userId: String }));
const WlVocalRole = mongoose.model('WlVocalRole', new mongoose.Schema({ roleId: String }));
const VocalPrivate = mongoose.model('VocalPrivate', new mongoose.Schema({ channelId: String, ownerId: String, locked: Number }));
const VocalRequest = mongoose.model('VocalRequest', new mongoose.Schema({ channelId: String, userId: String, status: String }));
const LogsConfig = mongoose.model('LogsConfig', new mongoose.Schema({ guildId: String, key: String, channelId: String }));
const SanctionQuota = mongoose.model('SanctionQuota', new mongoose.Schema({ userId: String, used: Number }));
const Warning = mongoose.model('Warning', new mongoose.Schema({ userId: String, staffId: String, type: String, reason: String, createdAt: Number, expiresAt: Number, active: { type: Number, default: 1 } }));
const Blr = mongoose.model('Blr', new mongoose.Schema({ userId: String, blockedRoles: [String], reason: String, staffId: String, createdAt: Number, active: { type: Number, default: 1 } }));
const StaffLevel = mongoose.model('StaffLevel', new mongoose.Schema({ roleId: String, level: Number, label: String }));
const Sanction = mongoose.model('Sanction', new mongoose.Schema({ userId: String, staffId: String, type: String, reason: String, duration: Number, createdAt: Number, expiresAt: Number, active: { type: Number, default: 1 } }));
const PermConfig = mongoose.model('PermConfig', new mongoose.Schema({ guildId: String, commandName: String, level: Number, roleIds: [String] }));
const PermRole = mongoose.model('PermRole', new mongoose.Schema({ guildId: String, level: Number, roleIds: [String], updatedAt: Number }));
const WlSanctionUser = mongoose.model('WlSanctionUser', new mongoose.Schema({ userId: String }));
const WlSanctionRole = mongoose.model('WlSanctionRole', new mongoose.Schema({ roleId: String }));

module.exports = {
    initDB, Stats, Ticket, TicketMessage, UniversalLog, Invitation, Todo, Config,
    WlBanUser, WlBanRole, WlStaffRole, WlVocalUser, WlVocalRole,
    VocalPrivate, VocalRequest, LogsConfig, SanctionQuota, Warning, Blr, StaffLevel,
    Sanction, PermConfig, PermRole, WlSanctionUser, WlSanctionRole
};
