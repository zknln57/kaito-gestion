const { PermRole } = require('./database');

const permRoleManager = {
    async getByLevel(guildId, level) {
        return PermRole.findOne({ guildId, level }).lean();
    },
    async setRoles(guildId, level, roleIds) {
        await PermRole.updateOne(
            { guildId, level },
            { guildId, level, roleIds, updatedAt: Date.now() },
            { upsert: true }
        );
    },
    async listAll(guildId) {
        return PermRole.find({ guildId }).sort({ level: 1 }).lean();
    },
    async resetLevel(guildId, level) {
        await PermRole.deleteOne({ guildId, level });
    },
    async resetAll(guildId) {
        await PermRole.deleteMany({ guildId });
    },
    async getMemberLevel(member) {
        const levels = await permRoleManager.listAll(member.guild.id);
        let maxLevel = 0;
        for (const lvl of levels) {
            if (lvl.roleIds?.some(id => member.roles.cache.has(id)) && lvl.level > maxLevel) {
                maxLevel = lvl.level;
            }
        }
        return maxLevel;
    }
};

module.exports = permRoleManager;
