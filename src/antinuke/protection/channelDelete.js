const { AuditLogEvent, PermissionFlagsBits } = require('discord.js');
const { whitelist, thresholds } = require('../config');
const logAction = require('../logs');

const channelDeleteMap = new Map();

module.exports = {
  name: 'channelDelete',
  async execute(channel, client) {
    const audit = await channel.guild.fetchAuditLogs({
      type: AuditLogEvent.ChannelDelete,
      limit: 1,
    }).catch(() => null);
    const entry = audit?.entries?.first();
    if (!entry) return;

    const executor = entry.executor;
    if (!executor || whitelist.includes(executor.id)) return;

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
        const member = await channel.guild.members.fetch(executor.id);
        if (member.bannable) {
          await member.ban({ reason: 'Anti-nuke: Mass channel deletions detected' });
          logAction(client, `🚨 ${executor.tag} was banned for nuking (channels).`);
        }
      } catch (err) {
        logAction(client, `⚠️ Tried to ban ${executor.tag} but failed.`);
      }
    }
  }
};
