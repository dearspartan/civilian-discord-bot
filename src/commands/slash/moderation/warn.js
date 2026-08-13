// src/commands/slash/moderation/warn.js
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { addWarning } = require('../../../utils/warningManager');
const { sendLog } = require('../../../utils/logManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Issue a formal warning to a user.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('The user to warn')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('Reason for the warning')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('target');
    const reason = interaction.options.getString('reason') || 'No reason provided.';
    const { guild, user } = interaction;

    if (targetUser.id === user.id) return interaction.reply({ content: '❌ You cannot warn yourself.', ephemeral: true });
    if (targetUser.id === interaction.client.user.id) return interaction.reply({ content: '❌ I cannot warn myself.', ephemeral: true });

    await interaction.deferReply({ ephemeral: false });

    // DM the user
    try {
      await targetUser.send(`⚠️ You received a warning in **${guild.name}**.\n**Reason:** ${reason}`);
    } catch {
      // Ignore DM failure
    }

    const { count, record, escalationAction } = await addWarning(guild, targetUser, user, reason);

    let replyMsg = `⚠️ **${targetUser.tag}** has been warned.\n**Reason:** ${reason}\n**Total Warnings:** ${count}`;
    if (escalationAction) {
      replyMsg += `\n🚨 **Auto-Escalation Triggered:** ${escalationAction}`;
    }

    await interaction.editReply({ content: replyMsg });

    // Log to moderation channel
    const logEmbed = new EmbedBuilder()
      .setTitle('⚠️ User Warned')
      .setColor('#FFA500')
      .addFields(
        { name: 'Target User', value: `${targetUser.tag} (\`${targetUser.id}\`)`, inline: true },
        { name: 'Moderator', value: `${user.tag} (\`${user.id}\`)`, inline: true },
        { name: 'Warning Count', value: `${count}`, inline: true },
        { name: 'Reason', value: reason },
      )
      .setTimestamp();

    if (escalationAction) {
      logEmbed.addFields({ name: 'Auto-Escalation', value: escalationAction });
    }

    await sendLog(interaction.client, guild.id, 'moderation', logEmbed);
  },
};
