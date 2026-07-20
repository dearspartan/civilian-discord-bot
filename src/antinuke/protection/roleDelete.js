// src/antinuke/protection/roleDelete.js
const { AuditLogEvent, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'roleDelete',
  async execute(role, client) {
    try {
      const audit = await role.guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 });
      const entry = audit.entries.first();
      if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (executor.id === client.user.id || role.guild.ownerId === executor.id) return;

      const member = await role.guild.members.fetch(executor.id);
      if (!member) return;

      await member.kick('Unauthorized role deletion detected [ANTI-NUKE]');
      console.log(`Kicked ${executor.tag} for deleting role ${role.name}`);
    } catch (err) {
      console.error('Anti-Nuke (roleDelete) error:', err);
    }
  },
};
