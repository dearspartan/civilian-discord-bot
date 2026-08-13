// src/antinuke/protection/guildBanAdd.js
const { AuditLogEvent } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban, client) {
    if (!ban.guild) return;

    try {
      const audit = await ban.guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 }).catch(() => null);
      const entry = audit?.entries?.first();
      if (!entry) return;

      // Verify audit log target matches banned user
      if (entry.target?.id !== ban.user.id) return;

      // Must be recent (within 5 seconds)
      if (Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (!executor) return;

      // Ignore bot itself and server owner
      if (executor.id === client.user.id || ban.guild.ownerId === executor.id) return;

      // Ignore whitelisted / co-owners
      if (isAuthorized(executor.id, ban.guild.id)) return;

      const member = await ban.guild.members.fetch(executor.id).catch(() => null);
      if (member && member.kickable) {
        await member.kick('Unauthorized ban detected [ANTI-NUKE]');
        console.log(`🚨 [ANTI-NUKE] Kicked ${executor.tag} for banning ${ban.user.tag}`);
      }
    } catch (err) {
      console.error('Anti-Nuke (guildBanAdd) error:', err);
    }
  },
};

