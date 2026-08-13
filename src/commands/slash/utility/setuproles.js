// src/commands/slash/utility/setuproles.js
const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-roles')
    .setDescription('Create an interactive self-role panel with single-select (color roles) or multi-select modes.')
    .addStringOption(option =>
      option.setName('title')
        .setDescription('Title of the role panel embed')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('description')
        .setDescription('Description/instructions for members')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('style')
        .setDescription('Display style for the role picker')
        .setRequired(true)
        .addChoices(
          { name: '🔘 Interactive Buttons', value: 'buttons' },
          { name: '📜 Dropdown Select Menu', value: 'select' }
        )
    )
    .addStringOption(option =>
      option.setName('selection_mode')
        .setDescription('Choose between Multi-Select (Notifications) or Single-Select (Color Roles)')
        .setRequired(true)
        .addChoices(
          { name: '🎨 Single-Select / Exclusive (Color Roles)', value: 'single' },
          { name: '☑️ Multi-Select / Toggle (Notification Roles)', value: 'multi' }
        )
    )
    .addRoleOption(option => option.setName('role1').setDescription('First self-assignable role').setRequired(true))
    .addStringOption(option => option.setName('emoji1').setDescription('Emoji for role 1 (e.g. 🔴 or 📢)'))
    .addRoleOption(option => option.setName('role2').setDescription('Second role'))
    .addStringOption(option => option.setName('emoji2').setDescription('Emoji for role 2'))
    .addRoleOption(option => option.setName('role3').setDescription('Third role'))
    .addStringOption(option => option.setName('emoji3').setDescription('Emoji for role 3'))
    .addRoleOption(option => option.setName('role4').setDescription('Fourth role'))
    .addStringOption(option => option.setName('emoji4').setDescription('Emoji for role 4'))
    .addRoleOption(option => option.setName('role5').setDescription('Fifth role'))
    .addStringOption(option => option.setName('emoji5').setDescription('Emoji for role 5'))
    .addStringOption(option => option.setName('image_url').setDescription('Header/Banner image URL for the panel embed'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .setDMPermission(false),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const style = interaction.options.getString('style');
    const mode = interaction.options.getString('selection_mode');
    const imageUrl = interaction.options.getString('image_url');

    const roleItems = [];
    for (let i = 1; i <= 5; i++) {
      const role = interaction.options.getRole(`role${i}`);
      const emoji = interaction.options.getString(`emoji${i}`);
      if (role) {
        roleItems.push({ role, emoji });
      }
    }

    const { guild } = interaction;
    const botMember = guild.members.me;

    // Check bot permission
    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return interaction.reply({
        content: '❌ I require the **Manage Roles** permission to run this command.',
        ephemeral: true,
      });
    }

    // Hierarchy check
    const unassignable = roleItems.filter(item => item.role.position >= botMember.roles.highest.position);
    if (unassignable.length > 0) {
      return interaction.reply({
        content: `❌ I cannot assign the following role(s) because they are higher than my top role:\n` +
          unassignable.map(item => `• ${item.role.name}`).join('\n'),
        ephemeral: true,
      });
    }

    const modeFooterText = mode === 'single'
      ? '🎨 Color Mode: Selecting a role replaces your previous color role.'
      : '☑️ Multi-Select: Click to toggle roles on/off.';

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(
        description + '\n\n' +
        roleItems.map(item => `${item.emoji ? item.emoji + ' ' : '• '}${item.role}`).join('\n')
      )
      .setColor(mode === 'single' ? '#FFD700' : '#00FF7F')
      .setFooter({ text: modeFooterText });

    if (imageUrl) {
      try {
        embed.setImage(imageUrl);
      } catch {
        // Invalid image URL ignored
      }
    }

    const components = [];

    if (style === 'buttons') {
      const row = new ActionRowBuilder();
      roleItems.forEach(item => {
        const btn = new ButtonBuilder()
          .setCustomId(`role_btn_${mode}_${item.role.id}`)
          .setLabel(item.role.name)
          .setStyle(ButtonStyle.Primary);
        if (item.emoji) btn.setEmoji(item.emoji);
        row.addComponents(btn);
      });

      // Add "Remove All Roles" Danger Button
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`role_btn_${mode}_remove_all`)
          .setLabel('Remove All')
          .setEmoji('🗑️')
          .setStyle(ButtonStyle.Danger)
      );

      components.push(row);
    } else {
      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`role_select_menu_${mode}`)
        .setPlaceholder(mode === 'single' ? 'Pick a color role...' : 'Select roles to add or remove...');

      roleItems.forEach(item => {
        const option = new StringSelectMenuOptionBuilder()
          .setLabel(item.role.name)
          .setValue(item.role.id)
          .setDescription(mode === 'single' ? `Set ${item.role.name} as your color role` : `Toggle the ${item.role.name} role`);
        if (item.emoji) option.setEmoji(item.emoji);
        selectMenu.addOptions(option);
      });

      // Add "Remove All Roles" option
      selectMenu.addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel('Remove All Roles')
          .setValue('role_remove_all')
          .setEmoji('🗑️')
          .setDescription('Clear all self-assigned roles from this panel')
      );

      components.push(new ActionRowBuilder().addComponents(selectMenu));
    }

    await interaction.channel.send({ embeds: [embed], components });

    return interaction.reply({
      content: `✅ **Role Selection Panel Created Successfully!** (${mode === 'single' ? '🎨 Single-Select / Color Mode' : '☑️ Multi-Select Mode'})`,
      ephemeral: true,
    });
  },
};
