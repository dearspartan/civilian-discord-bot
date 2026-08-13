const { AuditLogEvent } = require('discord.js');
const { whitelist, thresholds } = require('../config');
const { isAuthorized } = require('../../utils/checkWhitelist');
const logAction = require('../logs');

const channelDeleteMap = new Map();

module.exports = {
  name: 'channelDelete',
  async execute(channel, client) {
    if (!channel.guild) return;

    const audit = await channel.guild.fetchAuditLogs({
      type: AuditLogEvent.ChannelDelete,
      limit: 1,
    }).catch(() => null);
    const entry = audit?.entries?.first();
    if (!entry) return;

    // Verify audit log target matches channel ID
    if (entry.target?.id !== channel.id) return;

    // Must be recent (within 5 seconds)
    if (Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor) return;

    // Ignore bot itself and server owner
    if (executor.id === client.user.id || channel.guild.ownerId === executor.id) return;

    // Ignore static config whitelist and dynamic whitelist co-owners
    if (whitelist.includes(executor.id) || isAuthorized(executor.id, channel.guild.id)) return;

    const key = `${channel.guild.id}-${executor.id}-channelDelete`;
    const current = channelDeleteMap.get(key) || { count: 0, last: Date.now() };

    if (Date.now() - current.last > thresholds.timeFrame) {
      current.count = 1;
      current.last = Date.now();
    } else {
      current.count++;
    }

    channelDeleteMap.set(key, current);

    if (current.count >= thresholds.channelDelete) {
      try {
        const member = await channel.guild.members.fetch(executor.id).catch(() => null);
        if (member && member.bannable) {
          await member.ban({ reason: 'Anti-nuke: Mass channel deletions detected' });
          logAction(client, `🚨 ${executor.tag} was banned for nuking (channels).`);
        }
      } catch (err) {
        logAction(client, `⚠️ Tried to ban ${executor.tag} but failed.`);
      }
    }
  }
};

