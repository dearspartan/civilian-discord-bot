// src/commands/prefix/utility/leaderboard.js
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const levelManager = require('../../../utils/levelManager');

module.exports = {
  name: 'leaderboard',
  aliases: ['lb', 'top'],
  description: 'View the server\'s top members by Level & XP.',
  async execute(message, args, client) {
    const rawLeaderboard = levelManager.getLeaderboard(message.guild.id);

    if (!rawLeaderboard || rawLeaderboard.length === 0) {
      return message.reply('ℹ️ No leveling activity tracked yet in this server. Start chatting to gain XP!');
    }

    const pageSize = 10;
    const totalPages = Math.ceil(rawLeaderboard.length / pageSize);
    let currentPage = 0;

    const generateEmbed = (page) => {
      const start = page * pageSize;
      const currentEntries = rawLeaderboard.slice(start, start + pageSize);

      const description = currentEntries.map((entry, index) => {
        const globalRank = start + index + 1;
        let medal = `\`#${globalRank}\``;
        if (globalRank === 1) medal = '🥇 **#1**';
        else if (globalRank === 2) medal = '🥈 **#2**';
        else if (globalRank === 3) medal = '🥉 **#3**';

        return `${medal} <@${entry.userId}> — **Lvl ${entry.level}** \`(${entry.xp} XP)\``;
      }).join('\n');

      return new EmbedBuilder()
        .setTitle(`🏆 ${message.guild.name} — XP Leaderboard`)
        .setDescription(description || 'No entries on this page.')
        .setColor('#FFD700')
        .setFooter({ text: `Page ${page + 1} of ${totalPages} • Total Members: ${rawLeaderboard.length}` })
        .setTimestamp();
    };

    const generateRow = (page) => {
      return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('lb_prev')
          .setLabel('◀️ Previous')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page === 0),
        new ButtonBuilder()
          .setCustomId('lb_next')
          .setLabel('Next ▶️')
          .setStyle(ButtonStyle.Primary)
          .setDisabled(page >= totalPages - 1)
      );
    };

    const response = await message.reply({
      embeds: [generateEmbed(currentPage)],
      components: totalPages > 1 ? [generateRow(currentPage)] : [],
    });

    if (totalPages <= 1) return;

    const collector = response.createMessageComponentCollector({
      time: 60000,
    });

    collector.on('collect', async i => {
      if (i.user.id !== message.author.id) {
        return i.reply({ content: '❌ You cannot control this leaderboard menu.', ephemeral: true });
      }

      if (i.customId === 'lb_prev' && currentPage > 0) currentPage--;
      else if (i.customId === 'lb_next' && currentPage < totalPages - 1) currentPage++;

      await i.update({
        embeds: [generateEmbed(currentPage)],
        components: [generateRow(currentPage)],
      });
    });

    collector.on('end', () => {
      response.edit({ components: [] }).catch(() => null);
    });
  },
};
