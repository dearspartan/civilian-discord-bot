// src/antinuke/protection/guildBanAdd.js
const { AuditLogEvent } = require('discord.js');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban, client) {
    try {
      const audit = await ban.guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 });
      const entry = audit.entries.first();
      if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (executor.id === client.user.id || ban.guild.ownerId === executor.id) return;

      const member = await ban.guild.members.fetch(executor.id);
      if (!member) return;

      await member.kick('Unauthorized ban detected [ANTI-NUKE]');
      console.log(`Kicked ${executor.tag} for banning ${ban.user.tag}`);
    } catch (err) {
      console.error('Anti-Nuke (guildBanAdd) error:', err);
    }
  },
};
