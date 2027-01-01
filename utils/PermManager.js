const { PermConfig, StaffLevel, PermRole } = require('./database');
const { isOwner } = require('./ownerCheck');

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

    // ✅ Strict : renvoie false si pas de rôle configuré et pas owner/admin
    async isAllowed(member, commandName) {
        if (!member) return false;
        if (member.permissions?.has('Administrator')) return true;
        if (isOwner(member)) return true;

        // 1) Vérifie si la commande est configurée
        const cfg = await permManager.getConfig(member.guild.id, commandName);
        if (!cfg) return false; // non configurée → bloquée par défaut

        // 2) Rôle direct sur la commande
        if (cfg.roleIds?.length && member.roles.cache.some(r => cfg.roleIds.includes(r.id))) return true;

        // 3) Rôle associé au niveau Perm X via PermRole
        const permRole = await PermRole.findOne({ guildId: member.guild.id, level: cfg.level }).lean();
        if (permRole?.roleIds?.length && member.roles.cache.some(r => permRole.roleIds.includes(r.id))) return true;

        // 4) Fallback StaffLevel (ancien système)
        const staffLevels = await StaffLevel.find({ roleId: { $in: member.roles.cache.map(r => r.id) } }).lean();
        const memberLevel = staffLevels.length ? Math.max(...staffLevels.map(s => s.level)) : 0;
        return memberLevel >= cfg.level;
    }
};

module.exports = permManager;
