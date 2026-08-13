// src/commands/slash/utility/help.js
const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Displays the interactive help menu and command guide for Civilian.')
    .setDMPermission(false),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('📜 Civilian Bot — Command & Feature Guide')
      .setColor('#00FF7F')
      .setDescription(
        `Welcome to **Civilian**, an all-in-one Discord Security, Moderation, and Utility bot!\n\n` +
        `Select a category from the dropdown menu below to view specific commands and instructions.`
      )
      .addFields(
        {
          name: '🛡️ Anti-Nuke & Whitelist',
          value: 'Server protection, bot add guards, whitelist setup, `/backup` and `/restore`.',
          inline: false,
        },
        {
          name: '🔨 Moderation & Infractions',
          value: 'Bans, kicks, mutes, tempbans, `/warn` system, and 3-channel `/setlogs` audit logging.',
          inline: false,
        },
        {
          name: '🛠️ Utility & Reaction Roles',
          value: '`/setup-roles` panels, `/userinfo`, `/serverinfo`, emoji stealer (`!swipe`), and `!snipe`.',
          inline: false,
        }
      )
      .setFooter({ text: 'Civilian Security • Use the menu below to navigate' })
      .setTimestamp();

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_select_menu')
      .setPlaceholder('Select a command category...')
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Overview')
          .setValue('overview')
          .setEmoji('📜')
          .setDescription('Return to main overview'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Anti-Nuke & Whitelist')
          .setValue('antinuke')
          .setEmoji('🛡️')
          .setDescription('Server protection, backups & whitelist'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Moderation & Infractions')
          .setValue('moderation')
          .setEmoji('🔨')
          .setDescription('Moderation commands, warnings & tempbans'),
        new StringSelectMenuOptionBuilder()
          .setLabel('Utility & Reaction Roles')
          .setValue('utility')
          .setEmoji('🛠️')
          .setDescription('Self-roles, user info, server info & utilities')
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    return interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  },
};
