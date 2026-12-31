const { Warning, Blr } = require('./database');
const config = require('../config.json');

const warnings = {
    async add(userId, staffId, type, reason) {
        const typeData = config.avertissements.types[type];
        if (!typeData) throw new Error('Type d\'avertissement invalide.');
        const expiresAt = typeData.duration ? Date.now() + typeData.duration : null;
        const doc = await Warning.create({
            userId, staffId, type, reason,
            createdAt: Date.now(),
            expiresAt,
            active: 1
        });
        return doc._id;
    },

    async getActive(userId) {
        const now = Date.now();
        return Warning.find({
            userId,
            active: 1,
            $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }]
        }).sort({ createdAt: -1 }).lean();
    },

    async remove(id) {
        await Warning.updateOne({ _id: id }, { active: 0 });
    },

    async checkExpired() {
        const now = Date.now();
        return Warning.find({ active: 1, expiresAt: { $ne: null, $lte: now } }).lean();
    },

    // ---- BLR ----
    async addBlr(userId, staffId, reason, roles = []) {
        await Blr.updateOne(
            { userId },
            { userId, blockedRoles: roles, reason, staffId, createdAt: Date.now(), active: 1 },
            { upsert: true }
        );
    },

    async getBlr(userId) {
        return Blr.findOne({ userId, active: 1 }).lean();
    },

    async removeBlr(userId) {
        await Blr.updateOne({ userId }, { active: 0 });
    },

    async isRoleBlocked(userId, roleId) {
        const blr = await warnings.getBlr(userId);
        if (!blr) return false;
        return (blr.blockedRoles || []).includes(roleId);
    }
};

module.exports = warnings;
