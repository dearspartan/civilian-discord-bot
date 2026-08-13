// src/commands/slash/moderation/clearwarns.js
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { clearWarnings } = require('../../../utils/warningManager');
const { sendLog } = require('../../../utils/logManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clearwarns')
    .setDescription('Clear all warning records for a user.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user whose warnings to clear')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target');
    const { guild, user } = interaction;

    const clearedCount = clearWarnings(guild.id, targetUser.id);

    if (clearedCount === 0) {
      return interaction.reply({
        content: `ℹ️ **${targetUser.tag}** has no warnings to clear.`,
        ephemeral: true,
      });
    }

    await interaction.reply({
      content: `🧹 Cleared **${clearedCount}** warning(s) for **${targetUser.tag}**.`,
      ephemeral: false,
    });

    const logEmbed = new EmbedBuilder()
      .setTitle('🧹 Warnings Cleared')
      .setColor('#00FF00')
      .addFields(
        { name: 'Target User', value: `${targetUser.tag} (\`${targetUser.id}\`)`, inline: true },
        { name: 'Cleared By', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'Cleared Count', value: `${clearedCount}`, inline: true },
      )
      .setTimestamp();

    await sendLog(interaction.client, guild.id, 'moderation', logEmbed);
  },
};
