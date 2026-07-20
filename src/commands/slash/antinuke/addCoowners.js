const { SlashCommandBuilder } = require('discord.js');
const { getWhitelist, updateWhitelist } = require('../../../utils/checkWhitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addcoowner')
    .setDescription('Add a co-owner (max 2). Only server owner can run this.')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User to add as co-owner')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const target = interaction.options.getUser('user');

    // 🛑 Only server owner
    if (interaction.guild.ownerId !== userId) {
      return interaction.reply({
        content: '❌ Only the **Server Owner** can add co-owners.',
        ephemeral: true
      });
    }

    const whitelist = getWhitelist(guildId);
    if (!whitelist) {
      return interaction.reply({
        content: '❌ Whitelist is not set up yet. Run `/setupwhitelist` first.',
        ephemeral: true
      });
    }

    if (whitelist.coOwners.includes(target.id)) {
      return interaction.reply({
        content: '⚠️ This user is already a co-owner.',
        ephemeral: true
      });
    }

    if (whitelist.coOwners.length >= 2) {
      return interaction.reply({
        content: '🚫 You can only have up to 2 co-owners.',
        ephemeral: true
      });
    }

    updateWhitelist(guildId, data => {
      data.coOwners.push(target.id);
      return data;
    });

    return interaction.reply({
      content: `✅ ${target.tag} has been added as a co-owner.`,
      ephemeral: true
    });
  }
};
