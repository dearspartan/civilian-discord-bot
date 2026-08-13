const fs = require('fs');
const path = require('path');

const dataDir = path.resolve(__dirname, '../../../data');
const filePath = path.join(dataDir, 'civilcode.json');

module.exports = {
  name: 'civilcode',
  aliases: ['cc'],
  description: 'Add users to whitelist levels: owner, coowner, admin, trustedbot.',
  async execute(message, args) {
    if (!message.guild) return message.reply('❌ This command can only be used in a server.');

    // Only server owner or co-owners can manage civil code keys
    if (message.author.id !== message.guild.ownerId) {
      return message.reply('❌ Only the **server owner** can modify Civil Code settings.');
    }

    if (!args.length) {
      return message.reply('Usage: `civilcode <level> <@user>`\nLevels: `owner`, `coowner`, `admin`, `trustedbot`');
    }

    const [level, userMention] = args;
    const userId = userMention?.match(/\d+/)?.[0];

    if (!userId) return message.reply('Please mention a valid user or provide a valid ID.');
    if (!['owner', 'coowner', 'admin', 'trustedbot'].includes(level.toLowerCase()))
      return message.reply('Invalid level. Use: `owner`, `coowner`, `admin`, `trustedbot`.');

    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    let allGuildData = {};
    if (fs.existsSync(filePath)) {
      try {
        const raw = fs.readFileSync(filePath, 'utf8');
        allGuildData = JSON.parse(raw);
      } catch (err) {
        console.error('Error reading civilcode.json:', err);
        allGuildData = {};
      }
    }

    const guildId = message.guild.id;
    const guildData = allGuildData[guildId] || {
      owner: message.guild.ownerId,
      coOwners: [],
      admins: [],
      trustedBots: []
    };

    switch (level.toLowerCase()) {
      case 'owner':
        if (guildData.owner && guildData.owner !== userId)
          return message.reply(`There is already an owner set: <@${guildData.owner}>`);
        guildData.owner = userId;
        break;
      case 'coowner':
        if (guildData.coOwners.includes(userId))
          return message.reply('User is already a co-owner.');
        if (guildData.coOwners.length >= 2)
          return message.reply('You can only have up to 2 co-owners.');
        guildData.coOwners.push(userId);
        break;
      case 'admin':
        if (guildData.admins.includes(userId))
          return message.reply('User is already an admin.');
        guildData.admins.push(userId);
        break;
      case 'trustedbot':
        if (guildData.trustedBots.includes(userId))
          return message.reply('Bot is already trusted.');
        guildData.trustedBots.push(userId);
        break;
    }

    allGuildData[guildId] = guildData;
    fs.writeFileSync(filePath, JSON.stringify(allGuildData, null, 2));

    return message.reply(`✅ Successfully added <@${userId}> as **${level.toLowerCase()}** for this server.`);
  },
};

