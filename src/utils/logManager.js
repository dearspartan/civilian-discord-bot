// src/utils/logManager.js
const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');

const filePath = path.join(__dirname, '../data/logChannels.json');

// Ensure data folder & file exist
const dataDir = path.dirname(filePath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify({}));
}

function loadLogsConfig() {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveLogsConfig(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getLogChannel(guildId, type) {
  const config = loadLogsConfig();
  return config[guildId]?.[type] || null;
}

function setLogChannel(guildId, type, channelId) {
  const config = loadLogsConfig();
  if (!config[guildId]) config[guildId] = {};
  config[guildId][type] = channelId;
  saveLogsConfig(config);
}

async function sendLog(client, guildId, type, payload) {
  const channelId = getLogChannel(guildId, type);
  if (!channelId) return;

  try {
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || typeof channel.send !== 'function') return;

    if (payload instanceof EmbedBuilder) {
      await channel.send({ embeds: [payload] }).catch(() => null);
    } else if (typeof payload === 'object' && (payload.embeds || payload.content)) {
      await channel.send(payload).catch(() => null);
    } else if (typeof payload === 'string') {
      await channel.send({ content: payload }).catch(() => null);
    }
  } catch (err) {
    console.error(`Log send error (${type}):`, err);
  }
}

module.exports = {
  getLogChannel,
  setLogChannel,
  sendLog,
};
