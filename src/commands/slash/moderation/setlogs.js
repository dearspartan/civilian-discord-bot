// src/commands/slash/moderation/setlogs.js
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { setLogChannel } = require('../../../utils/logManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setlogs')
    .setDescription('Configure logging channels for message edits/deletes, moderation, and server events.')
    .addStringOption(option =>
      option.setName('type')
        .setDescription('The category of log channel to configure')
        .setRequired(true)
        .addChoices(
          { name: '💬 Messages (Edits & Deletes)', value: 'messages' },
          { name: '🛡️ Moderation (Bans, Kicks, Mutes, Warns, Anti-Nuke)', value: 'moderation' },
          { name: '⚙️ Server & Bot (Joins, Leaves, Roles, Channels)', value: 'server' }
        )
    )
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('The text channel to send logs to')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const type = interaction.options.getString('type');
    const channel = interaction.options.getChannel('channel');

    setLogChannel(interaction.guild.id, type, channel.id);

    const typeLabels = {
      messages: '💬 Messages Log',
      moderation: '🛡️ Moderation Log',
      server: '⚙️ Server & Bot Log',
    };

    return interaction.reply({
      content: `✅ Successfully set **${typeLabels[type]}** to ${channel}.`,
      ephemeral: true,
    });
  },
};
