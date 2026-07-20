// src/commands/prefix/antinuke/setupcivilcode.js

const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

const dataDir = path.resolve(__dirname, '../../../data');
const filePath = path.join(dataDir, 'civilcode.json');

module.exports = {
  name: 'setupcivilcode',
  aliases: ['setupcc'],
  description: 'Initializes Civil Code system and explains how it works.',
  async execute(message) {
    // Only allow server owner to run setup
    if (message.author.id !== message.guild.ownerId) {
      return message.reply('❌ Only the **server owner** can set up Civil Code.');
    }

    // Ensure data folder exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    let civilData = {};

    // Read existing file if exists
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath);
      try {
        civilData = JSON.parse(raw);
      } catch (err) {
        console.error('Invalid JSON in civilcode.json, resetting file...');
        civilData = {};
      }

      // If guild already setup
      if (civilData[message.guild.id]) {
        return message.reply('✅ Civil Code is already initialized for this server.');
      }
    }

    // Create entry for current guild
    civilData[message.guild.id] = {
      owner: message.guild.ownerId,
      coOwners: [],
      admins: [],
      trustedBots: []
    };

    // Write back to file
    fs.writeFileSync(filePath, JSON.stringify(civilData, null, 2));

    // Send info embed
    const embed = new EmbedBuilder()
      .setTitle('📜 Civil Code Initialized')
      .setColor(0x00bfff)
      .setDescription(
        `**Civil Code** is a whitelist system that protects your server from nukes and malicious actions.\n\n` +
        `It establishes clear trust levels:\n\n` +
        `👑 **Owner** – Full control (set during setup)\n` +
        `🤝 **Co-Owners** – Max 2 users with owner-level permissions\n` +
        `🛡️ **Admins** – Trusted moderators or staff\n` +
        `🤖 **Trusted Bots** – Whitelisted bots safe from restrictions\n\n` +
        `Use \`addcoowner\`, \`addadmin\`, and \`addtrustedbots\` to extend your Civil Code.`
      )
      .setFooter({ text: `Civilian Anti-Nuke System • Server: ${message.guild.name}` })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
