// src/commands/slash/utility/rank.js
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const levelManager = require('../../../utils/levelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('View your or another user\'s level, XP, and server rank card.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user whose rank card you want to view')
    )
    .setDMPermission(false),

  async execute(interaction) {
    const target = interaction.options.getUser('target') || interaction.user;
    const stats = levelManager.getUserStats(interaction.guild.id, target.id);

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

    return interaction.reply({ embeds: [embed] });
  },
};
