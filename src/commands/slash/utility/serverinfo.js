// src/commands/slash/utility/serverinfo.js
const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Display detailed statistics, boost status, and info for this server.')
    .setDMPermission(false),

  async execute(interaction) {
    const { guild } = interaction;

    await interaction.deferReply({ ephemeral: false });

    try {
      await guild.fetch();
      await guild.members.fetch();
      await guild.channels.fetch();
      await guild.roles.fetch();

      const createdTimestamp = Math.floor(guild.createdTimestamp / 1000);
      const owner = await guild.fetchOwner().catch(() => null);

      const totalMembers = guild.memberCount;
      const humanCount = guild.members.cache.filter(m => !m.user.bot).size;
      const botCount = guild.members.cache.filter(m => m.user.bot).size;

      const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
      const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
      const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;

      const boostTier = guild.premiumTier;
      const boostCount = guild.premiumSubscriptionCount || 0;

      const embed = new EmbedBuilder()
        .setTitle(`🏰 Server Info — ${guild.name}`)
        .setColor('#00BFFF')
        .setThumbnail(guild.iconURL({ size: 512, dynamic: true }))
        .addFields(
          { name: '👑 Server Owner', value: owner ? `${owner.user.tag} (${owner})` : 'Unknown', inline: true },
          { name: '🆔 Server ID', value: `\`${guild.id}\``, inline: true },
          { name: '🚀 Boost Status', value: `Level ${boostTier} (${boostCount} Boosts)`, inline: true },
          { name: '📅 Created On', value: `<t:${createdTimestamp}:R> (<t:${createdTimestamp}:F>)` },
          { name: '👥 Members', value: `Total: **${totalMembers}** (👨 Humans: **${humanCount}** | 🤖 Bots: **${botCount}**)`, inline: false },
          { name: '💬 Channels', value: `Text: **${textChannels}** | Voice: **${voiceChannels}** | Categories: **${categories}**`, inline: true },
          { name: '🏷️ Roles', value: `**${guild.roles.cache.size}** roles`, inline: true },
          { name: '🛡️ Verification Level', value: `\`${guild.verificationLevel}\``, inline: true }
        )
        .setFooter({ text: `Requested by ${interaction.user.tag}` })
        .setTimestamp();

      if (guild.banner) {
        embed.setImage(guild.bannerURL({ size: 1024, dynamic: true }));
      }

      return interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error('Serverinfo error:', err);
      return interaction.editReply({ content: `❌ Failed to fetch server info: \`${err.message}\`` });
    }
  },
};
