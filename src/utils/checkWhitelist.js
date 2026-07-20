// src/utils/checkWhitelist.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'data', 'whitelist.json');

function load() {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function save(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getWhitelist(guildId) {
  const data = load();
  return data[guildId];
}

function setWhitelist(guildId, newData) {
  const data = load();
  data[guildId] = newData;
  save(data);
}

function updateWhitelist(guildId, updater) {
  const data = load();
  const existing = data[guildId] || { coOwners: [], trustedBots: [], whitelistedUsers: [] };
  const updated = updater(existing);
  data[guildId] = updated;
  save(data);
}

function isOwner(userId, guildId) {
  const wl = getWhitelist(guildId);
  return wl?.ownerId === userId;
}

function isCoOwner(userId, guildId) {
  const wl = getWhitelist(guildId);
  return wl?.coOwners.includes(userId);
}

function isAuthorized(userId, guildId) {
  const wl = getWhitelist(guildId);
  return wl?.ownerId === userId || wl?.coOwners.includes(userId);
}

module.exports = {
  getWhitelist,
  setWhitelist,
  updateWhitelist,
  isOwner,
  isCoOwner,
  isAuthorized,
};
