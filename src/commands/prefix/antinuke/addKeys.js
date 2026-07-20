const fs = require('fs');
const path = require('path');

const dataDir = path.resolve(__dirname, '../../../data');
const filePath = path.join(dataDir, 'civilcode.json');

module.exports = {
  name: 'civilcode',
  aliases: ['cc'],
  description: 'Add users to whitelist levels: owner, coowner, admin, trustedbot.',
  async execute(message, args) {
    if (!args.length) {
      return message.reply('Usage: `civilcode <level> <@user>`\nLevels: `owner`, `coowner`, `admin`, `trustedbot`');
    }

    const [level, userMention] = args;
    const userId = userMention?.match(/\d+/)?.[0];

    if (!userId) return message.reply('Please mention a valid user.');
    if (!['owner', 'coowner', 'admin', 'trustedbot'].includes(level.toLowerCase()))
      return message.reply('Invalid level. Use: `owner`, `coowner`, `admin`, `trustedbot`.');

    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    let data = {
      owner: '',
      coOwners: [],
      admins: [],
      trustedBots: []
    };

    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath);
      data = JSON.parse(raw);
    }

    switch (level.toLowerCase()) {
      case 'owner':
        if (data.owner && data.owner !== userId)
          return message.reply(`There is already an owner set: <@${data.owner}>`);
        data.owner = userId;
        break;
      case 'coowner':
        if (data.coOwners.includes(userId))
          return message.reply('User is already a co-owner.');
        if (data.coOwners.length >= 2)
          return message.reply('You can only have 2 co-owners.');
        data.coOwners.push(userId);
        break;
      case 'admin':
        if (data.admins.includes(userId))
          return message.reply('User is already an admin.');
        data.admins.push(userId);
        break;
      case 'trustedbot':
        if (data.trustedBots.includes(userId))
          return message.reply('Bot is already trusted.');
        data.trustedBots.push(userId);
        break;
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return message.reply(`✅ Successfully added <@${userId}> as **${level.toLowerCase()}**.`);
  },
};
