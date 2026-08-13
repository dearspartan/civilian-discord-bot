// src/events/helpMenu.js
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isStringSelectMenu() || interaction.customId !== 'help_select_menu') return;

    const value = interaction.values[0];

    const embed = new EmbedBuilder().setTimestamp();

    if (value === 'overview') {
      embed
        .setTitle('📜 Civilian Bot — Command & Feature Guide')
        .setColor('#00FF7F')
        .setDescription(
          `Welcome to **Civilian**, an all-in-one Discord Security, Moderation, Leveling, and Utility bot!\n\n` +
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
            name: '⭐ Leveling & Ranking',
            value: '`/rank` cards, `/leaderboard`, `/levelroles` auto-rewards, and `/setleveling`.',
            inline: false,
          },
          {
            name: '🛠️ Utility & Reaction Roles',
            value: '`/setup-roles` panels, `/userinfo`, `/serverinfo`, emoji stealer (`!swipe`), and `!snipe`.',
            inline: false,
          }
        )
        .setFooter({ text: 'Civilian Security • Use the menu below to navigate' });
    } else if (value === 'antinuke') {
      embed
        .setTitle('🛡️ Anti-Nuke & Whitelist Commands')
        .setColor('#00BFFF')
        .setDescription('Proactive server security, bot addition protection, and server snapshot recovery.')
        .addFields(
          { name: '`/setupwhitelist`', value: 'Initialize the server whitelist system (Server Owner only).' },
          { name: '`/addcoowner <user>`', value: 'Add a co-owner with owner-level bot permissions (Max 2).' },
          { name: '`/addtrustedbot <bot>`', value: 'Whitelist a bot to bypass bot-add protection.' },
          { name: '`/backup`', value: 'Create a full JSON snapshot of all channels, roles, and categories.' },
          { name: '`/restore`', value: 'Rebuild missing channels and roles from the latest backup.' },
          { name: '`!civilcode <level> <user>`', value: 'Prefix command to manage Civil Code trust levels.' }
        )
        .setFooter({ text: 'Anti-Nuke Protection Active • 24/7 Server Defense' });
    } else if (value === 'moderation') {
      embed
        .setTitle('🔨 Moderation & Infractions Commands')
        .setColor('#FF4500')
        .setDescription('Staff enforcement tools, infraction warnings, tempbans, and audit logging.')
        .addFields(
          { name: '`/setlogs <type> <channel>`', value: 'Configure 3 log channels (`messages`, `moderation`, `server`).' },
          { name: '`/warn <user> [reason]`', value: 'Issue a formal warning (3 warns = 1h timeout, 5 = kick, 7 = ban).' },
          { name: '`/warnings <user>`', value: 'Check a user\'s warning count and infraction history.' },
          { name: '`/clearwarns <user>`', value: 'Clear all active warning records for a user.' },
          { name: '`/tempban <user> <duration> [reason]`', value: 'Temporarily ban a user with automated unban (`10m`, `2h`, `1d`).' },
          { name: '`/ban <user> [reason]` / `!ban`', value: 'Permanently ban a user from the server.' },
          { name: '`/kick <user> [reason]` / `!kick`', value: 'Kick a member from the server.' },
          { name: '`/mute <user> <duration> [reason]` / `!mute`', value: 'Timeout a member.' },
          { name: '`/unban <user>` / `/unmute <user>`', value: 'Unban or remove timeout from a member.' }
        )
        .setFooter({ text: 'Moderation System • Required Permission: Staff/Admin' });
    } else if (value === 'utility') {
      embed
        .setTitle('🛠️ Utility & Leveling Commands')
        .setColor('#7289DA')
        .setDescription('Interactive self-assignable role panels, level ranking cards, leaderboards, and server tools.')
        .addFields(
          { name: '`/rank [user]` / `!rank`', value: 'Display your or another user\'s level, XP progress bar, and server rank `#`.' },
          { name: '`/leaderboard` / `!lb`', value: 'View top server members by Level & XP with interactive page buttons.' },
          { name: '`/levelroles <add/remove/list>`', value: 'Configure level reward roles that auto-assign upon leveling up.' },
          { name: '`/setleveling <status> [channel]`', value: 'Enable/disable level-up announcements & set custom channel.' },
          { name: '`/setup-roles <title> <desc> ...`', value: 'Generate a button or dropdown self-assignable role panel.' },
          { name: '`/userinfo [user]`', value: 'Display account age, join date, join position `#`, top role, and permissions.' },
          { name: '`/serverinfo`', value: 'Display server stats, member count (humans vs bots), and Boost Status.' },
          { name: '`!swipe [emoji]`', value: 'Steal emojis/stickers from messages with interactive buttons.' },
          { name: '`!snipe`', value: 'View the most recently deleted message in the channel.' }
        )
        .setFooter({ text: 'Civilian Utilities • Available to all members' });
    }

    return interaction.update({ embeds: [embed] }).catch(() => null);
  },
};
