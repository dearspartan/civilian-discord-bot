// src/events/messageCreate.js
const { getPrefix } = require('../models/prefix');
const levelManager = require('../utils/levelManager');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    // Process XP for messaging activity
    try {
      const levelUp = levelManager.addXP(message.guild.id, message.author.id);
      if (levelUp && levelUp.leveledUp) {
        // Auto-assign Level Reward Roles
        const levelRoles = levelManager.getLevelRoles(message.guild.id);
        const botMember = message.guild.members.me;

        for (const [lvl, roleId] of Object.entries(levelRoles)) {
          if (levelUp.newLevel >= Number(lvl)) {
            const role = await message.guild.roles.fetch(roleId).catch(() => null);
            if (role && !message.member.roles.cache.has(role.id)) {
              if (botMember && role.position < botMember.roles.highest.position) {
                await message.member.roles.add(role).catch(() => null);
              }
            }
          }
        }

        // Send Level-Up Notification
        const settings = levelManager.getLevelSettings(message.guild.id);
        if (settings.enabled !== false) {
          let targetChannel = message.channel;
          if (settings.channelId && settings.channelId !== 'current') {
            const customChannel = await message.guild.channels.fetch(settings.channelId).catch(() => null);
            if (customChannel) targetChannel = customChannel;
          }

          const embed = new EmbedBuilder()
            .setTitle('🎉 Level Up!')
            .setDescription(`Congratulations ${message.author}! You have reached **Level ${levelUp.newLevel}**! 🚀`)
            .setColor('#FFD700')
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }));

          await targetChannel.send({ embeds: [embed] }).catch(() => null);
        }
      }
    } catch (err) {
      console.error('XP Processing Error:', err);
    }

    // Handle Prefix Commands
    const prefix = getPrefix(message.guild.id);
    if (!message.content.startsWith(prefix)) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    let command = client.prefixCommands.get(commandName);

    // If not found, check aliases
    if (!command) {
      const aliasTo = client.prefixAliases.get(commandName);
      if (aliasTo) command = client.prefixCommands.get(aliasTo);
    }

    if (!command) return;

    try {
      await command.execute(message, args, client);
    } catch (error) {
      console.error(`❌ Error executing prefix command ${commandName}:`, error);
      message.reply('❌ There was an error executing that command.');
    }
  }
};
