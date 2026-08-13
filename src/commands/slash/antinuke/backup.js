// src/commands/slash/antinuke/backup.js
const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const backupsDir = path.resolve(__dirname, '../../../data/backups');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('backup')
    .setDescription('Create a backup snapshot of server roles and channels (Server Owner only).'),

  async execute(interaction) {
    const { guild, user } = interaction;

    if (guild.ownerId !== user.id) {
      return interaction.reply({
        content: '❌ Only the **Server Owner** can create server backups.',
        ephemeral: true,
      });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      if (!fs.existsSync(backupsDir)) {
        fs.mkdirSync(backupsDir, { recursive: true });
      }

      // Fetch all roles & channels
      await guild.roles.fetch();
      await guild.channels.fetch();

      const rolesData = guild.roles.cache
        .filter(r => !r.managed && r.id !== guild.id) // exclude bot/integration roles & @everyone
        .map(r => ({
          id: r.id,
          name: r.name,
          color: r.color,
          hoist: r.hoist,
          mentionable: r.mentionable,
          permissions: r.permissions.bitfield.toString(),
          position: r.position,
        }));

      const channelsData = guild.channels.cache
        .filter(c => c.type !== 4) // Non-category channels first or all channels
        .map(c => ({
          id: c.id,
          name: c.name,
          type: c.type,
          parentId: c.parentId,
          position: c.position,
          topic: c.topic || null,
          nsfw: c.nsfw || false,
          bitrate: c.bitrate || null,
          userLimit: c.userLimit || null,
          permissionOverwrites: c.permissionOverwrites.cache.map(o => ({
            id: o.id,
            type: o.type,
            allow: o.allow.bitfield.toString(),
            deny: o.deny.bitfield.toString(),
          })),
        }));

      const categoriesData = guild.channels.cache
        .filter(c => c.type === 4) // Categories
        .map(c => ({
          id: c.id,
          name: c.name,
          position: c.position,
        }));

      const backupObject = {
        guildId: guild.id,
        guildName: guild.name,
        timestamp: new Date().toISOString(),
        categories: categoriesData,
        roles: rolesData,
        channels: channelsData,
      };

      const backupFilePath = path.join(backupsDir, `${guild.id}.json`);
      fs.writeFileSync(backupFilePath, JSON.stringify(backupObject, null, 2));

      return interaction.editReply({
        content: `✅ **Server Backup Created Successfully!**\n` +
          `• Saved **${rolesData.length}** roles\n` +
          `• Saved **${categoriesData.length}** categories\n` +
          `• Saved **${channelsData.length}** channels\n` +
          `*Timestamp: ${backupObject.timestamp}*`,
      });
    } catch (err) {
      console.error('Backup Command Error:', err);
      return interaction.editReply({
        content: `❌ Failed to create backup: \`${err.message}\``,
      });
    }
  },
};
