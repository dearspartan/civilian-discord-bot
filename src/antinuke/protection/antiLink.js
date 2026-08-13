// src/antinuke/protection/antiLink.js
const { PermissionsBitField } = require('discord.js');
const { isAuthorized } = require('../../utils/checkWhitelist');
const logAction = require('../logs');

const INVITE_REGEX = /(https?:\/\/)?(www\.)?(discord\.(gg|io|me|li)|discord(app)?\.com\/invite)\/[a-zA-Z0-9-]+/gi;

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (!message.guild || message.author.bot) return;

    const { guild, author, member, content } = message;

    // Ignore server owner, authorized whitelist, and ManageMessages staff
    if (
      author.id === guild.ownerId ||
      isAuthorized(author.id, guild.id) ||
      member?.permissions.has(PermissionsBitField.Flags.ManageMessages)
    ) {
      return;
    }

    if (INVITE_REGEX.test(content)) {
      try {
        await message.delete().catch(() => null);

        const warning = await message.channel.send(
          `🚫 **${author.tag}**, posting unauthorized Discord server invite links is not allowed!`
        ).catch(() => null);

        setTimeout(() => warning?.delete().catch(() => null), 8000);

        logAction(
          client,
          `🛡️ **[ANTI-LINK]** Deleted invite link posted by ${author.tag} (${author.id}) in #${message.channel.name}.`
        );
      } catch (err) {
        console.error('Anti-Link protection error:', err);
      }
    }
  },
};
