const { WlVocalUser, WlVocalRole } = require('./database');

const whitelist = {
    async addVocalRole(roleId) {
        await WlVocalRole.updateOne({ roleId }, { roleId }, { upsert: true });
    },
    async removeVocalRole(roleId) {
        await WlVocalRole.deleteOne({ roleId });
    },
    async addVocalUser(userId) {
        await WlVocalUser.updateOne({ userId }, { userId }, { upsert: true });
    },
    async removeVocalUser(userId) {
        await WlVocalUser.deleteOne({ userId });
    },
    async isVocalWhitelisted(member) {
        const roles = (await WlVocalRole.find().lean()).map(r => r.roleId);
        const users = (await WlVocalUser.find().lean()).map(u => u.userId);
        return users.includes(member.id) || member.roles.cache.some(r => roles.includes(r.id));
    },
    async getLists() {
        return {
            users: (await WlVocalUser.find().lean()).map(u => u.userId),
            roles: (await WlVocalRole.find().lean()).map(r => r.roleId)
        };
    },
    async clear() {
        await WlVocalUser.deleteMany({});
        await WlVocalRole.deleteMany({});
    }
};

module.exports = whitelist;
