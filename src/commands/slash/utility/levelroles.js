// src/commands/slash/utility/levelroles.js
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const levelManager = require('../../../utils/levelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('levelroles')
    .setDescription('Configure automated level reward roles.')
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a level reward role')
        .addIntegerOption(option =>
          option.setName('level')
            .setDescription('Required level to unlock role')
            .setRequired(true)
            .setMinValue(1)
        )
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('Role to award')
            .setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a level reward role setting')
        .addIntegerOption(option =>
          option.setName('level')
            .setDescription('Level requirement to remove')
            .setRequired(true)
            .setMinValue(1)
        )
    )
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all configured level reward roles')
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .setDMPermission(false),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;

    if (subcommand === 'add') {
      const level = interaction.options.getInteger('level');
      const role = interaction.options.getRole('role');

      // Check bot hierarchy
      const botMember = interaction.guild.members.me;
      if (role.position >= botMember.roles.highest.position) {
        return interaction.reply({
          content: `❌ I cannot award **${role.name}** because it is positioned higher than my top role.`,
          ephemeral: true,
        });
      }

      levelManager.addLevelRole(guildId, level, role.id);
      return interaction.reply({
        content: `✅ **Level Reward Set!** Members will now receive ${role} upon reaching **Level ${level}**.`,
        ephemeral: true,
      });
    }

    if (subcommand === 'remove') {
      const level = interaction.options.getInteger('level');
      const removed = levelManager.removeLevelRole(guildId, level);

      if (!removed) {
        return interaction.reply({
          content: `❌ No level reward role was found for **Level ${level}**.`,
          ephemeral: true,
        });
      }

      return interaction.reply({
        content: `✅ **Removed level reward role configuration for Level ${level}.**`,
        ephemeral: true,
      });
    }

    if (subcommand === 'list') {
      const levelRoles = levelManager.getLevelRoles(guildId);
      const entries = Object.entries(levelRoles).sort((a, b) => Number(a[0]) - Number(b[0]));

      if (entries.length === 0) {
        return interaction.reply({
          content: 'ℹ️ No level reward roles configured for this server yet. Use `/levelroles add` to create one!',
          ephemeral: true,
        });
      }

      const description = entries.map(([lvl, roleId]) => `• **Level ${lvl}** ➔ <@&${roleId}>`).join('\n');

      const embed = new EmbedBuilder()
        .setTitle(`🎖️ ${interaction.guild.name} — Level Reward Roles`)
        .setDescription(description)
        .setColor('#00FF7F')
        .setFooter({ text: 'Level roles are automatically assigned when members level up.' });

      return interaction.reply({ embeds: [embed] });
    }
  },
};
