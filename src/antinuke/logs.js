module.exports = async function logAction(client, message) {
  const logChannelId = 'YOUR_LOG_CHANNEL_ID'; // replace with your log channel
  const logChannel = await client.channels.fetch(logChannelId).catch(() => null);
  if (logChannel) {
    logChannel.send(message).catch(() => {});
  }
};
