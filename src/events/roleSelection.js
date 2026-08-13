// src/events/roleSelection.js
module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.guild) return;

    let mode = 'multi';
    let isRemoveAll = false;
    let roleId = null;

    if (interaction.isButton() && interaction.customId.startsWith('role_btn_')) {
      const parts = interaction.customId.split('_'); // e.g. ["role", "btn", "single", "12345"]
      if (parts.length >= 4) {
        mode = parts[2];
        if (parts[3] === 'remove' && parts[4] === 'all') {
          isRemoveAll = true;
        } else {
          roleId = parts[3];
        }
      } else if (interaction.customId === 'role_btn_remove_all') {
        isRemoveAll = true;
      } else {
        roleId = interaction.customId.replace('role_btn_', '');
      }
    } else if (interaction.isStringSelectMenu() && interaction.customId.startsWith('role_select_menu')) {
      if (interaction.customId.includes('_single')) mode = 'single';
      const selected = interaction.values[0];
      if (selected === 'role_remove_all') {
        isRemoveAll = true;
      } else {
        roleId = selected;
      }
    } else {
      return; // Not a role selection interaction
    }

    // Defer reply immediately to prevent 3000ms Discord interaction timeout
    await interaction.deferReply({ ephemeral: true }).catch(() => null);

    const { guild, member, message } = interaction;

    try {
      // 1. Extract all role IDs on this panel message
      const panelRoleIds = [];
      if (message.components.length > 0) {
        message.components.forEach(row => {
          row.components.forEach(comp => {
            if (comp.customId?.startsWith('role_btn_')) {
              const btnRole = comp.customId.split('_').pop();
              if (btnRole && btnRole !== 'all') panelRoleIds.push(btnRole);
            } else if (comp.options) {
              comp.options.forEach(opt => {
                if (opt.value !== 'role_remove_all') {
                  panelRoleIds.push(opt.value);
                }
              });
            }
          });
        });
      }

      // Handle "Remove All Roles"
      if (isRemoveAll) {
        const rolesToRemove = member.roles.cache.filter(r => panelRoleIds.includes(r.id));
        if (rolesToRemove.size === 0) {
          return interaction.editReply({
            content: 'ℹ️ You do not currently have any roles from this panel.',
          });
        }

        await member.roles.remove(rolesToRemove);
        return interaction.editReply({
          content: `🧹 **Removed ${rolesToRemove.size} role(s) from your profile.**`,
        });
      }

      // Handle Role Assignment
      const role = await guild.roles.fetch(roleId).catch(() => null);
      if (!role) {
        return interaction.editReply({
          content: '❌ That role no longer exists in this server.',
        });
      }

      // Check bot hierarchy
      const botMember = guild.members.me;
      if (role.position >= botMember.roles.highest.position) {
        return interaction.editReply({
          content: `❌ I cannot assign **${role.name}** because it is positioned higher than my bot role.`,
        });
      }

      // Mode: SINGLE-SELECT (Color Role Mode)
      if (mode === 'single') {
        const otherPanelRoleIds = panelRoleIds.filter(id => id !== role.id);
        const previousColorRoles = member.roles.cache.filter(r => otherPanelRoleIds.includes(r.id));

        const hasTargetRole = member.roles.cache.has(role.id);

        if (hasTargetRole) {
          // User already has this color role -> remove it
          await member.roles.remove(role);
          return interaction.editReply({
            content: `❌ Removed color role **${role.name}**.`,
          });
        } else {
          // Remove previous color roles if any
          if (previousColorRoles.size > 0) {
            await member.roles.remove(previousColorRoles);
          }
          await member.roles.add(role);
          return interaction.editReply({
            content: `🎨 Set your color role to **${role.name}**${previousColorRoles.size > 0 ? ` *(replaced previous color role)*` : ''}.`,
          });
        }
      } else {
        // Mode: MULTI-SELECT (Standard Toggle)
        if (member.roles.cache.has(role.id)) {
          await member.roles.remove(role);
          return interaction.editReply({
            content: `❌ Removed role **${role.name}**.`,
          });
        } else {
          await member.roles.add(role);
          return interaction.editReply({
            content: `✅ Assigned role **${role.name}**.`,
          });
        }
      }
    } catch (err) {
      console.error('Role Selection Event Error:', err);
      return interaction.editReply({
        content: `❌ Failed to update role: \`${err.message}\``,
      }).catch(() => null);
    }
  },
};
