const { SlashCommandBuilder } = require('discord.js');
const { getWhitelist, updateWhitelist } = require('../../../utils/checkWhitelist');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addtrustedbot')
    .setDescription('Add a trusted bot (only Server Owner or Co-Owners can run this).')
    .addUserOption(option =>
      option.setName('bot')
        .setDescription('Bot to trust')
        .setRequired(true)
    ),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const target = interaction.options.getUser('bot');

    if (!target.bot) {
      return interaction.reply({
        content: '❌ The selected user is not a bot.',
        ephemeral: true
      });
    }

    const whitelist = getWhitelist(guildId);
    if (!whitelist) {
      return interaction.reply({
        content: '❌ Whitelist is not set up yet. Use `/setupwhitelist` first.',
        ephemeral: true
      });
    }

    const isOwner = interaction.guild.ownerId === userId;
    const isCoOwner = whitelist.coOwners.includes(userId);

    if (!isOwner && !isCoOwner) {
      return interaction.reply({
        content: '🚫 Only the **Server Owner** or a **Co-Owner** can add trusted bots.',
        ephemeral: true
      });
    }

    if (whitelist.trustedBots.includes(target.id)) {
      return interaction.reply({
        content: '⚠️ This bot is already trusted.',
        ephemeral: true
      });
    }

    updateWhitelist(guildId, data => {
      data.trustedBots.push(target.id);
      return data;
    });

    return interaction.reply({
      content: `✅ ${target.tag} has been added to the trusted bots list.`,
      ephemeral: true
    });
  }
};
