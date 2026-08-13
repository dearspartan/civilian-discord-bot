// src/commands/slash/antinuke/restore.js
const { SlashCommandBuilder, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const backupsDir = path.resolve(__dirname, '../../../data/backups');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('restore')
    .setDescription('Restore missing roles and channels from the latest server backup (Server Owner only).'),

  async execute(interaction) {
    const { guild, user } = interaction;

    if (guild.ownerId !== user.id) {
      return interaction.reply({
        content: '❌ Only the **Server Owner** can restore server backups.',
        ephemeral: true,
      });
    }

    const backupFilePath = path.join(backupsDir, `${guild.id}.json`);
    if (!fs.existsSync(backupFilePath)) {
      return interaction.reply({
        content: '❌ No backup found for this server. Run `/backup` first to create one.',
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const backupData = JSON.parse(fs.readFileSync(backupFilePath, 'utf8'));

      await guild.roles.fetch();
      await guild.channels.fetch();

      let restoredRolesCount = 0;
      let restoredCategoriesCount = 0;
      let restoredChannelsCount = 0;

      // 1. Restore Roles
      for (const roleData of backupData.roles) {
        const existingRole = guild.roles.cache.find(r => r.name === roleData.name || r.id === roleData.id);
        if (!existingRole) {
          await guild.roles.create({
            name: roleData.name,
            color: roleData.color,
            hoist: roleData.hoist,
            mentionable: roleData.mentionable,
            permissions: BigInt(roleData.permissions),
            reason: 'Restoring from Anti-Nuke Server Backup',
          }).catch(() => null);
          restoredRolesCount++;
        }
      }

      // 2. Restore Categories
      const categoryMap = new Map();
      for (const catData of backupData.categories) {
        let existingCat = guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && c.name === catData.name);
        if (!existingCat) {
          existingCat = await guild.channels.create({
            name: catData.name,
            type: ChannelType.GuildCategory,
            position: catData.position,
            reason: 'Restoring from Anti-Nuke Server Backup',
          }).catch(() => null);
          if (existingCat) restoredCategoriesCount++;
        }
        if (existingCat) categoryMap.set(catData.id, existingCat.id);
      }

      // 3. Restore Channels
      for (const chData of backupData.channels) {
        const existingChannel = guild.channels.cache.find(c => c.name === chData.name && c.type === chData.type);
        if (!existingChannel) {
          const parentId = chData.parentId ? (categoryMap.get(chData.parentId) || null) : null;
          await guild.channels.create({
            name: chData.name,
            type: chData.type,
            parent: parentId,
            topic: chData.topic,
            nsfw: chData.nsfw,
            bitrate: chData.bitrate || undefined,
            userLimit: chData.userLimit || undefined,
            reason: 'Restoring from Anti-Nuke Server Backup',
          }).catch(() => null);
          restoredChannelsCount++;
        }
      }

      return interaction.editReply({
        content: `✅ **Server Restoration Completed!**\n` +
          `• Restored **${restoredRolesCount}** missing roles\n` +
          `• Restored **${restoredCategoriesCount}** missing categories\n` +
          `• Restored **${restoredChannelsCount}** missing channels`,
      });
    } catch (err) {
      console.error('Restore Command Error:', err);
      return interaction.editReply({
        content: `❌ Restoration failed: \`${err.message}\``,
      });
    }
  },
};
