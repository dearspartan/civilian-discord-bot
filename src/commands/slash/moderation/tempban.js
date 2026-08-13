// src/commands/slash/moderation/tempban.js
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../../../utils/logManager');

function parseDuration(str) {
  const match = str.match(/^(\d+)(m|h|d)$/);
  if (!match) return null;
  const num = parseInt(match[1]);
  const unit = match[2];
  if (unit === 'm') return num * 60 * 1000;
  if (unit === 'h') return num * 60 * 60 * 1000;
  if (unit === 'd') return num * 24 * 60 * 60 * 1000;
  return null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tempban')
    .setDescription('Temporarily ban a user for a specific duration (e.g. 10m, 2h, 1d).')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user to temporarily ban')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('duration')
        .setDescription('Ban duration (e.g., 30m, 2h, 1d, 7d)')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for temporary ban')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided.';
    const { guild, user, client } = interaction;
    const botMember = guild.members.me;

    const durationMs = parseDuration(durationStr);
    if (!durationMs) {
      return interaction.reply({
        content: '❌ Invalid duration format. Use e.g. `30m` (30 mins), `2h` (2 hours), or `1d` (1 day).',
        ephemeral: true,
      });
    }

    if (targetUser.id === user.id) return interaction.reply({ content: '❌ You cannot ban yourself.', ephemeral: true });
    if (targetUser.id === client.user.id) return interaction.reply({ content: '❌ I cannot ban myself.', ephemeral: true });

    let targetMember = await guild.members.fetch(targetUser.id).catch(() => null);
    if (targetMember) {
      if (targetMember.roles.highest.position >= botMember.roles.highest.position) {
        return interaction.reply({ content: '❌ Cannot ban user: their top role is equal to or higher than mine.', ephemeral: true });
      }
      if (targetMember.roles.highest.position >= interaction.member.roles.highest.position && guild.ownerId !== user.id) {
        return interaction.reply({ content: '❌ Cannot ban user: their top role is equal to or higher than yours.', ephemeral: true });
      }
    }

    await interaction.deferReply({ ephemeral: false });

    // DM user
    try {
      await targetUser.send(`🔨 You have been temporarily banned from **${guild.name}** for ${durationStr}.\n**Reason:** ${reason}`);
    } catch {
      // Ignore DM errors
    }

    try {
      await guild.members.ban(targetUser.id, { reason: `[Tempban ${durationStr}] ${reason}` });

      await interaction.editReply({
        content: `🔨 **${targetUser.tag}** has been temporarily banned for **${durationStr}**.\n**Reason:** ${reason}`,
      });

      const logEmbed = new EmbedBuilder()
        .setTitle('⏳ User Tempbanned')
        .setColor('#FF4500')
        .addFields(
          { name: 'Target User', value: `${targetUser.tag} (\`${targetUser.id}\`)`, inline: true },
          { name: 'Moderator', value: `${user.tag} (\`${user.id}\`)`, inline: true },
          { name: 'Duration', value: durationStr, inline: true },
          { name: 'Reason', value: reason },
        )
        .setTimestamp();

      await sendLog(client, guild.id, 'moderation', logEmbed);

      // Schedule automated unban
      setTimeout(async () => {
        try {
          await guild.bans.remove(targetUser.id, 'Tempban expired');
          const unbanLogEmbed = new EmbedBuilder()
            .setTitle('🔓 Tempban Expired (Auto-Unban)')
            .setColor('#00FF00')
            .addFields(
              { name: 'Unbanned User', value: `${targetUser.tag} (\`${targetUser.id}\`)`, inline: true },
              { name: 'Original Duration', value: durationStr, inline: true }
            )
            .setTimestamp();
          await sendLog(client, guild.id, 'moderation', unbanLogEmbed);
        } catch (unbanErr) {
          console.error(`Auto-unban failed for ${targetUser.id}:`, unbanErr);
        }
      }, durationMs);

    } catch (err) {
      console.error('Tempban Error:', err);
      return interaction.editReply({ content: `❌ Failed to tempban user: \`${err.message}\`` });
    }
  },
};
