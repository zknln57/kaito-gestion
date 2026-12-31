const { SanctionQuota } = require('./database');
const config = require('../config.json');

const quota = {
    async getUsage(userId) {
        const row = await SanctionQuota.findOne({ userId });
        return row ? row.used : 0;
    },
    async addUsage(userId) {
        const current = await quota.getUsage(userId);
        const next = current + 1;
        await SanctionQuota.updateOne({ userId }, { userId, used: next }, { upsert: true });
        return next;
    },
    async resetUsage(userId) {
        await SanctionQuota.deleteOne({ userId });
    },
    async checkAndWarn(userId) {
        const used = await quota.addUsage(userId);
        const max = config.sanctions.quota;
        if (used >= max) {
            await quota.resetUsage(userId);
            return { derank: true, used, max };
        }
        return { derank: false, used, max };
    }
};

module.exports = quota;
