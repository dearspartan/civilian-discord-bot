// src/antinuke/protection/roleDelete.js
const { AuditLogEvent } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');

module.exports = {
  name: 'roleDelete',
  async execute(role, client) {
    if (!role.guild) return;

    try {
      const audit = await role.guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 }).catch(() => null);
      const entry = audit?.entries?.first();
      if (!entry) return;

      // Target must match deleted role
      if (entry.target?.id !== role.id) return;

      // Must be recent (within 5 seconds)
      if (Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (!executor) return;

      // Ignore bot itself and server owner
      if (executor.id === client.user.id || role.guild.ownerId === executor.id) return;

      // Ignore whitelisted / co-owners
      if (isAuthorized(executor.id, role.guild.id)) return;

      const member = await role.guild.members.fetch(executor.id).catch(() => null);
      if (member && member.kickable) {
        await member.kick('Unauthorized role deletion detected [ANTI-NUKE]');
        console.log(`🚨 [ANTI-NUKE] Kicked ${executor.tag} for deleting role ${role.name}`);
      }
    } catch (err) {
      console.error('Anti-Nuke (roleDelete) error:', err);
    }
  },
};

