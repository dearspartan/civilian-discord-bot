const { sendLog } = require('../utils/logManager');

module.exports = async function logAction(client, message, guildId = null) {
  console.log(`[ANTI-NUKE LOG] ${message}`);

  if (guildId) {
    await sendLog(client, guildId, 'moderation', message);
  } else {
    // Broadcast fallback to all guilds with configured moderation log channels
    client.guilds.cache.forEach(guild => {
      sendLog(client, guild.id, 'moderation', message);
    });
  }
};


