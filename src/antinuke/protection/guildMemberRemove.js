// src/antinuke/protection/guildMemberRemove.js
const { AuditLogEvent } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    if (!member.guild) return;

    try {
      const audit = await member.guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 1 }).catch(() => null);
      const entry = audit?.entries?.first();
      if (!entry) return;

      // Verify the audit log entry corresponds directly to this member leaving
      if (entry.target?.id !== member.id) return;

      // Must be recent (within 5 seconds)
      if (Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (!executor) return;

      // Ignore bot itself and server owner
      if (executor.id === client.user.id || member.guild.ownerId === executor.id) return;

      // Ignore whitelisted / co-owners
      if (isAuthorized(executor.id, member.guild.id)) return;

      const kicker = await member.guild.members.fetch(executor.id).catch(() => null);
      if (kicker && kicker.kickable) {
        await kicker.kick('Unauthorized kick detected [ANTI-NUKE]');
        console.log(`🚨 [ANTI-NUKE] Kicked ${executor.tag} for unauthorized kick of ${member.user.tag}`);
      }
    } catch (err) {
      console.error('Anti-Nuke (guildMemberRemove) error:', err);
    }
  },
};

