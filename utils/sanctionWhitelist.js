const { WlBanUser, WlBanRole } = require('./database');

const sanctionWhitelist = {
    async addUser(userId) {
        await WlBanUser.updateOne({ userId }, { userId }, { upsert: true });
    },
    async removeUser(userId) {
        await WlBanUser.deleteOne({ userId });
    },
    async addRole(roleId) {
        await WlBanRole.updateOne({ roleId }, { roleId }, { upsert: true });
    },
    async removeRole(roleId) {
        await WlBanRole.deleteOne({ roleId });
    },
    async isWhitelisted(member) {
        const users = (await WlBanUser.find().lean()).map(u => u.userId);
        const roles = (await WlBanRole.find().lean()).map(r => r.roleId);
        return users.includes(member.id) || member.roles.cache.some(r => roles.includes(r.id));
    },
    async getLists() {
        return {
            users: (await WlBanUser.find().lean()).map(u => u.userId),
            roles: (await WlBanRole.find().lean()).map(r => r.roleId)
        };
    },
    async clear() {
        await WlBanUser.deleteMany({});
        await WlBanRole.deleteMany({});
    }
};

module.exports = sanctionWhitelist;
