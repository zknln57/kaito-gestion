const { WlBanUser, WlBanRole } = require('./database');

const banWhitelist = {
    async addUser(userId) { await WlBanUser.updateOne({ userId }, { userId }, { upsert: true }); },
    async addRole(roleId) { await WlBanRole.updateOne({ roleId }, { roleId }, { upsert: true }); },
    async isWhitelisted(member) {
        const users = (await WlBanUser.find().lean()).map(u => u.userId);
        const roles = (await WlBanRole.find().lean()).map(r => r.roleId);
        return users.includes(member.id) || member.roles.cache.some(r => roles.includes(r.id));
    }
};

module.exports = banWhitelist;
