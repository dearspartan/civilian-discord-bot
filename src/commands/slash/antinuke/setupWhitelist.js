const { SlashCommandBuilder } = require('discord.js');
const { getWhitelist, setWhitelist } = require('../../../utils/checkWhitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setupwhitelist')
    .setDescription('Initialize the whitelist system (only the server owner can run this)'),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;

    // 🛑 Only allow Server Owner
    if (interaction.guild.ownerId !== userId) {
      return interaction.reply({
        content: '❌ Only the **Server Owner** can run this command.',
        ephemeral: true
      });
    }

    const existing = getWhitelist(guildId);
    if (existing) {
      return interaction.reply({
        content: '⚠️ Whitelist system is already set up.',
        ephemeral: true
      });
    }

    setWhitelist(guildId, {
      ownerId: userId,
      coOwners: [],
      trustedBots: [],
      whitelistedUsers: []
    });

    return interaction.reply({
      content: '✅ Whitelist system has been initialized.',
      ephemeral: true
    });
  }
};
