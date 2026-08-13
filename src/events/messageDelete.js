// src/events/messageDelete.js
const { Collection, EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logManager');
const snipes = new Collection();

module.exports = {
  name: 'messageDelete',
  async execute(message, client) {
    if (!message.guild || message.author?.bot) return;

    // If the message is partial, try to fetch it
    if (message.partial) {
      try {
        message = await message.fetch();
      } catch (err) {
        return console.warn('Could not fetch partial message on delete:', err);
      }
    }

    snipes.set(message.channel.id, {
      content: message.content || '[No Text]',
      author: message.author,
      image: message.attachments.first()?.proxyURL || null,
      time: new Date(),
    });

    setTimeout(() => snipes.delete(message.channel.id), 60 * 60 * 1000); // 1 hour

    // Log deleted message to 'messages' log channel
    try {
      const content = message.content || '[No Text Content / Attachment Only]';
      const embed = new EmbedBuilder()
        .setTitle('🗑️ Message Deleted')
        .setColor('#FF0000')
        .setAuthor({
          name: message.author?.tag || 'Unknown User',
          iconURL: message.author?.displayAvatarURL(),
        })
        .addFields(
          { name: 'Author', value: `${message.author} (\`${message.author?.id}\`)`, inline: true },
          { name: 'Channel', value: `${message.channel}`, inline: true },
          { name: 'Content', value: content.length > 1024 ? content.slice(0, 1021) + '...' : content }
        )
        .setTimestamp();

      if (message.attachments.size > 0) {
        embed.setImage(message.attachments.first()?.proxyURL);
      }

      await sendLog(client, message.guild.id, 'messages', embed);
    } catch (err) {
      console.error('messageDelete log error:', err);
    }
  },
  snipes,
};

