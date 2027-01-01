const { PermConfig, StaffLevel } = require('./database');

const permManager = {
    async getConfig(guildId, commandName) {
        return PermConfig.findOne({ guildId, commandName }).lean();
    },

    async setConfig(guildId, commandName, level, roleIds) {
        await PermConfig.updateOne(
            { guildId, commandName },
            { guildId, commandName, level, roleIds },
            { upsert: true }
        );
    },

    async removeConfig(guildId, commandName) {
        await PermConfig.deleteOne({ guildId, commandName });
    },

    async resetAll(guildId) {
        await PermConfig.deleteMany({ guildId });
    },

    async listAll(guildId) {
        return PermConfig.find({ guildId }).lean();
    },

    async isAllowed(member, commandName) {
        if (member.permissions.has('Administrator')) return true;

        const cfg = await permManager.getConfig(member.guild.id, commandName);
        if (!cfg) return true;

        if (cfg.roleIds?.length) {
            if (member.roles.cache.some(r => cfg.roleIds.includes(r.id))) return true;
        }

        const staffLevels = await StaffLevel.find({
            roleId: { $in: member.roles.cache.map(r => r.id) }
        }).lean();
        const memberLevel = staffLevels.length ? Math.max(...staffLevels.map(s => s.level)) : 0;
        if (memberLevel >= cfg.level) return true;

        return false;
    }
};

module.exports = permManager;
