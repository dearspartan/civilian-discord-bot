// src/commands/slash/utility/userinfo.js
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Display detailed profile stats, join position, and permissions for a user.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user to view info for')
        .setRequired(false)
    )
    .setDMPermission(false),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target') || interaction.user;
    const { guild } = interaction;

    await interaction.deferReply({ ephemeral: false });

    try {
      const member = await guild.members.fetch(targetUser.id).catch(() => null);

      const createdTimestamp = Math.floor(targetUser.createdTimestamp / 1000);
      const joinedTimestamp = member?.joinedTimestamp ? Math.floor(member.joinedTimestamp / 1000) : null;

      // Calculate Join Position
      let joinPosition = 'N/A';
      if (member) {
        const fetchedMembers = await guild.members.fetch();
        const sortedMembers = fetchedMembers.sort((a, b) => (a.joinedTimestamp || 0) - (b.joinedTimestamp || 0));
        joinPosition = Array.from(sortedMembers.keys()).indexOf(member.id) + 1;
      }

      // Key Permissions Summary
      const keyPermissions = [];
      if (member) {
        const perms = member.permissions;
        if (perms.has(PermissionFlagsBits.Administrator)) keyPermissions.push('Administrator');
        if (perms.has(PermissionFlagsBits.ManageGuild)) keyPermissions.push('Manage Guild');
        if (perms.has(PermissionFlagsBits.ManageRoles)) keyPermissions.push('Manage Roles');
        if (perms.has(PermissionFlagsBits.ManageChannels)) keyPermissions.push('Manage Channels');
        if (perms.has(PermissionFlagsBits.BanMembers)) keyPermissions.push('Ban Members');
        if (perms.has(PermissionFlagsBits.KickMembers)) keyPermissions.push('Kick Members');
        if (perms.has(PermissionFlagsBits.ModerateMembers)) keyPermissions.push('Moderate Members');
        if (perms.has(PermissionFlagsBits.ManageMessages)) keyPermissions.push('Manage Messages');
      }

      const roles = member ? member.roles.cache.filter(r => r.id !== guild.id) : null;
      const highestRole = member ? member.roles.highest : 'None';

      const embed = new EmbedBuilder()
        .setTitle(`👤 User Info — ${targetUser.tag}`)
        .setColor(member?.displayHexColor || '#2892D7')
        .setThumbnail(targetUser.displayAvatarURL({ size: 512, dynamic: true }))
        .addFields(
          { name: '🆔 User ID', value: `\`${targetUser.id}\``, inline: true },
          { name: '🤖 Account Type', value: targetUser.bot ? 'Bot' : 'Human', inline: true },
          { name: '🥇 Join Position', value: member ? `#${joinPosition}` : 'Not in server', inline: true },
          { name: '📅 Account Created', value: `<t:${createdTimestamp}:R> (<t:${createdTimestamp}:F>)` },
          { name: '📥 Server Joined', value: joinedTimestamp ? `<t:${joinedTimestamp}:R> (<t:${joinedTimestamp}:F>)` : 'N/A' },
          { name: '👑 Highest Role', value: `${highestRole}`, inline: true },
          { name: '🏷️ Role Count', value: roles ? `${roles.size}` : '0', inline: true },
          { name: '🛡️ Key Permissions', value: keyPermissions.length ? keyPermissions.join(', ') : 'Standard Member' }
        )
        .setFooter({ text: `Requested by ${interaction.user.tag}` })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });
    } catch (err) {
      console.error('Userinfo error:', err);
      return interaction.editReply({ content: `❌ Failed to fetch user info: \`${err.message}\`` });
    }
  },
};
