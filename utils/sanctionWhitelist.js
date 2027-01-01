const { WlSanctionUser, WlSanctionRole } = require('./database');

const sanctionWhitelist = {
    async addUser(userId) { await WlSanctionUser.updateOne({ userId }, { userId }, { upsert: true }); },
    async removeUser(userId) { await WlSanctionUser.deleteOne({ userId }); },
    async addRole(roleId) { await WlSanctionRole.updateOne({ roleId }, { roleId }, { upsert: true }); },
    async removeRole(roleId) { await WlSanctionRole.deleteOne({ roleId }); },
    async isWhitelisted(member) {
        const users = (await WlSanctionUser.find().lean()).map(u => u.userId);
        const roles = (await WlSanctionRole.find().lean()).map(r => r.roleId);
        return users.includes(member.id) || member.roles.cache.some(r => roles.includes(r.id));
    },
    async getLists() {
        return {
            users: (await WlSanctionUser.find().lean()).map(u => u.userId),
            roles: (await WlSanctionRole.find().lean()).map(r => r.roleId)
        };
    },
    async clear() { await WlSanctionUser.deleteMany({}); await WlSanctionRole.deleteMany({}); }
};

module.exports = sanctionWhitelist;
