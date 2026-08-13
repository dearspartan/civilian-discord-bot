// src/antinuke/protection/botAdd.js
const { AuditLogEvent } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');
const logAction = require('../logs');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    if (!member.guild || !member.user.bot) return;

    try {
      // Fetch recent BotAdd audit log
      const audit = await member.guild.fetchAuditLogs({ type: AuditLogEvent.BotAdd, limit: 1 }).catch(() => null);
      const entry = audit?.entries?.first();
      if (!entry) return;

      // Verify audit log target matches the joining bot
      if (entry.target?.id !== member.id) return;

      // Must be recent (within 10 seconds)
      if (Date.now() - entry.createdTimestamp > 10000) return;

      const executor = entry.executor;
      if (!executor) return;

      // Ignore if added by bot itself or server owner
      if (executor.id === client.user.id || member.guild.ownerId === executor.id) return;

      // Check if executor is authorized (owner or co-owner)
      if (isAuthorized(executor.id, member.guild.id)) return;

      // Action 1: Kick the unauthorized bot
      if (member.kickable) {
        await member.kick('Unauthorized bot addition [ANTI-NUKE]');
      }

      // Action 2: Kick the invoker
      const invokerMember = await member.guild.members.fetch(executor.id).catch(() => null);
      if (invokerMember && invokerMember.kickable) {
        await invokerMember.kick(`Invited unauthorized bot (${member.user.tag}) [ANTI-NUKE]`);
      }

      logAction(client, `🚨 **[ANTI-NUKE]** Unauthorized bot ${member.user.tag} added by ${executor.tag}. Both bot and invoker were kicked.`);
      console.log(`🚨 [ANTI-NUKE] Kicked unauthorized bot ${member.user.tag} and invoker ${executor.tag}`);
    } catch (err) {
      console.error('Anti-Nuke (botAdd) error:', err);
    }
  },
};
