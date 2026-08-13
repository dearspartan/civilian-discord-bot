// src/commands/prefix/utility/rank.js
const { EmbedBuilder } = require('discord.js');
const levelManager = require('../../../utils/levelManager');

module.exports = {
  name: 'rank',
  description: 'View your or another user\'s level, XP, and rank card.',
  async execute(message, args, client) {
    const target = message.mentions.users.first() || message.author;
    const stats = levelManager.getUserStats(message.guild.id, target.id);

    const progress = Math.min(stats.xp / stats.neededXP, 1);
    const filled = Math.floor(progress * 10);
    const empty = 10 - filled;
    const progressBar = '▓'.repeat(filled) + '░'.repeat(empty);
    const percentage = Math.floor(progress * 100);

    const embed = new EmbedBuilder()
      .setTitle(`🎖️ Rank Card — ${target.username}`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 256 }))
      .setColor('#00FF7F')
      .addFields(
        { name: '⭐ Level', value: `\`${stats.level}\``, inline: true },
        { name: '🏆 Server Rank', value: stats.rank ? `\`#${stats.rank}\`` : '`Unranked`', inline: true },
        { name: '⚡ XP Progress', value: `\`${stats.xp} / ${stats.neededXP} XP\``, inline: true },
        { name: '📊 Progress Bar', value: `\`[${progressBar}]\` **${percentage}%**` }
      )
      .setFooter({ text: 'Earn XP by sending messages in the server!' });

    return message.reply({ embeds: [embed] });
  },
};
