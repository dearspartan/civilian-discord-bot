// src/antinuke/protection/guildMemberRemove.js
const { AuditLogEvent } = require('discord.js');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    try {
      const audit = await member.guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 1 });
      const entry = audit.entries.first();
      if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

      const executor = entry.executor;
      if (executor.id === client.user.id || member.guild.ownerId === executor.id) return;

      const kicker = await member.guild.members.fetch(executor.id);
      if (!kicker) return;

      await kicker.kick('Unauthorized kick detected [ANTI-NUKE]');
      console.log(`Kicked ${executor.tag} for kicking ${member.user.tag}`);
    } catch (err) {
      console.error('Anti-Nuke (guildMemberRemove) error:', err);
    }
  },
};
