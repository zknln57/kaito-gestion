const OWNER_ID = '1588307896528142476';
const OWNER_ROLE_ID = '1588360182998765569';

function isBotOwner(member) { return member.id === OWNER_ID; }
function isOwner(member) { return member.id === OWNER_ID || member.roles.cache.has(OWNER_ROLE_ID); }
function isWhitelistManager(member) { return isOwner(member); }

module.exports = { OWNER_ID, OWNER_ROLE_ID, isBotOwner, isOwner, isWhitelistManager };
