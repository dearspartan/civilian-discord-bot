// src/commands/slash/utility/setleveling.js
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const levelManager = require('../../../utils/levelManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setleveling')
    .setDescription('Configure level-up notifications and announcement channel.')
    .addStringOption(option =>
      option.setName('status')
        .setDescription('Enable or disable level-up announcements')
        .setRequired(true)
        .addChoices(
          { name: '🟢 Enabled', value: 'enabled' },
          { name: '🔴 Disabled', value: 'disabled' }
        )
    )
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel where level-up messages are posted (leave empty for current channel)')
        .addChannelTypes(ChannelType.GuildText)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const status = interaction.options.getString('status');
    const channel = interaction.options.getChannel('channel');

    const enabled = status === 'enabled';
    const channelId = channel ? channel.id : 'current';

    levelManager.setLevelSettings(interaction.guild.id, {
      enabled,
      channelId,
    });

    if (!enabled) {
      return interaction.reply({
        content: '🔴 **Level-up announcement messages have been disabled.** (XP tracking remains active in background)',
        ephemeral: true,
      });
    }

    const channelText = channel ? `${channel}` : 'the channel where members are chatting';

    return interaction.reply({
      content: `🟢 **Level-up announcements enabled!** Messages will be posted in ${channelText}.`,
      ephemeral: true,
    });
  },
};
