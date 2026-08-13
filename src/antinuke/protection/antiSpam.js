// src/antinuke/protection/antiSpam.js
const { PermissionsBitField } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');
const logAction = require('../logs');

const MAX_MENTIONS = 5;
const TIMEOUT_DURATION = 60 * 60 * 1000; // 1 hour

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (!message.guild || message.author.bot) return;

    const { guild, author, member, content } = message;

    // Ignore server owner and authorized co-owners/whitelist
    if (author.id === guild.ownerId || isAuthorized(author.id, guild.id)) return;

    // Check 1: Mass user mentions (> 5 users)
    const userMentionCount = message.mentions.users.size;
    const isEveryonePing = message.mentions.everyone;

    // Check if member has legitimate MentionEveryone permission
    const canPingEveryone = member?.permissions.has(PermissionsBitField.Flags.MentionEveryone);

    const isViolation = (userMentionCount > MAX_MENTIONS) || (isEveryonePing && !canPingEveryone);

    if (isViolation) {
      try {
        // Delete offending message
        await message.delete().catch(() => null);

        // Apply timeout if member is moderatable
        if (member && member.moderatable) {
          await member.timeout(TIMEOUT_DURATION, 'Anti-Spam / Mass Mention violation [ANTI-NUKE]');
        }

        // Send notification warning
        const warning = await message.channel.send(
          `⚠️ **${author.tag}** has been timed out for 1 hour due to Mass Ping / Anti-Spam protection.`
        ).catch(() => null);

        setTimeout(() => warning?.delete().catch(() => null), 10000);

        logAction(
          client,
          `🚨 **[ANTI-SPAM]** ${author.tag} (${author.id}) was timed out for 1 hour in #${message.channel.name} (Mass pings / Unauthorized @everyone).`
        );
      } catch (err) {
        console.error('Anti-Spam protection error:', err);
      }
    }
  },
};
