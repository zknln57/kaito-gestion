const { StaffLevel } = require('./database');

const hierarchy = {
    async getLevel(member) {
        if (member.permissions.has('Administrator')) return 999;
        const levels = await StaffLevel.find().lean();
        const memberLevels = levels.filter(l => member.roles.cache.has(l.roleId)).map(l => l.level);
        return memberLevels.length ? Math.max(...memberLevels) : 0;
    },

    async canSanction(actor, target) {
        const actorLevel = await hierarchy.getLevel(actor);
        const targetLevel = await hierarchy.getLevel(target);

        if (actor.id === target.id) return { ok: false, reason: 'Tu ne peux pas te sanctionner toi-même.' };
        if (target.permissions.has('Administrator')) return { ok: false, reason: 'Impossible de sanctionner un administrateur.' };
        if (actorLevel <= targetLevel) return { ok: false, reason: 'Tu ne peux pas sanctionner un membre de hiérarchie égale ou supérieure.' };

        return { ok: true };
    },

    async canAssignRole(actor, role) {
        const actorLevel = await hierarchy.getLevel(actor);
        const levels = await StaffLevel.find().lean();
        const roleData = levels.find(r => r.roleId === role.id);
        const targetLevel = roleData ? roleData.level : 0;

        if (role.position >= actor.roles.highest.position) {
            return { ok: false, reason: 'Rôle supérieur ou égal à ton niveau.' };
        }
        if (targetLevel >= actorLevel && actorLevel !== 999) {
            return { ok: false, reason: 'Tu ne peux pas attribuer un rôle de niveau égal ou supérieur au tien.' };
        }

        return { ok: true };
    },

    async setLevel(roleId, level, label = '') {
        await StaffLevel.updateOne({ roleId }, { roleId, level, label }, { upsert: true });
    },

    async listLevels() {
        return StaffLevel.find().sort({ level: -1 }).lean();
    }
};

module.exports = hierarchy;
