// src/events/messageUpdate.js
const { EmbedBuilder } = require('discord.js');
const { sendLog } = require('../utils/logManager');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage, client) {
    if (!oldMessage.guild || oldMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    try {
      const oldContent = oldMessage.content || '[No Text / Embed / Media]';
      const newContent = newMessage.content || '[No Text / Embed / Media]';

      const embed = new EmbedBuilder()
        .setTitle('✏️ Message Edited')
        .setColor('#FFA500')
        .setAuthor({
          name: oldMessage.author?.tag || 'Unknown User',
          iconURL: oldMessage.author?.displayAvatarURL(),
        })
        .addFields(
          { name: 'Author', value: `${oldMessage.author} (\`${oldMessage.author?.id}\`)`, inline: true },
          { name: 'Channel', value: `${oldMessage.channel}`, inline: true },
          { name: 'Before', value: oldContent.length > 1024 ? oldContent.slice(0, 1021) + '...' : oldContent },
          { name: 'After', value: newContent.length > 1024 ? newContent.slice(0, 1021) + '...' : newContent }
        )
        .setTimestamp();

      await sendLog(client, oldMessage.guild.id, 'messages', embed);
    } catch (err) {
      console.error('messageUpdate log error:', err);
    }
  },
};
