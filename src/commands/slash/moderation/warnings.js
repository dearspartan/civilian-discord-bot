// src/commands/slash/moderation/warnings.js
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { getWarnings } = require('../../../utils/warningManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('Check warning history for a user.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user whose warnings to inspect')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target');
    const warnings = getWarnings(interaction.guild.id, targetUser.id);

    if (!warnings.length) {
      return interaction.reply({
        content: `✅ **${targetUser.tag}** has no active warnings on this server.`,
        ephemeral: true,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle(`📜 Warning History — ${targetUser.tag}`)
      .setColor('#FF9900')
      .setDescription(`Total Warnings: **${warnings.length}**`)
      .setThumbnail(targetUser.displayAvatarURL())
      .setTimestamp();

    warnings.slice(-10).forEach((w, index) => {
      embed.addFields({
        name: `#${index + 1} • Mod: ${w.moderatorTag}`,
        value: `**Reason:** ${w.reason}\n*Date: ${new Date(w.timestamp).toLocaleDateString()}*`,
      });
    });

    return interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
