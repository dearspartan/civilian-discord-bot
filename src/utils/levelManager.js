// src/utils/levelManager.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const levelsFilePath = path.join(dataDir, 'levels.json');
const rolesFilePath = path.join(dataDir, 'levelroles.json');
const settingsFilePath = path.join(dataDir, 'levelsettings.json');

// Ensure directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Memory Caches
let levelsData = {};
let levelRolesData = {};
let levelSettingsData = {};
const xpCooldowns = new Map(); // key: `${guildId}:${userId}` -> timestamp

function loadData() {
  try {
    if (fs.existsSync(levelsFilePath)) {
      levelsData = JSON.parse(fs.readFileSync(levelsFilePath, 'utf8'));
    }
    if (fs.existsSync(rolesFilePath)) {
      levelRolesData = JSON.parse(fs.readFileSync(rolesFilePath, 'utf8'));
    }
    if (fs.existsSync(settingsFilePath)) {
      levelSettingsData = JSON.parse(fs.readFileSync(settingsFilePath, 'utf8'));
    }
  } catch (err) {
    console.error('Error loading leveling data:', err);
  }
}

function saveData() {
  try {
    fs.writeFileSync(levelsFilePath, JSON.stringify(levelsData, null, 2));
    fs.writeFileSync(rolesFilePath, JSON.stringify(levelRolesData, null, 2));
    fs.writeFileSync(settingsFilePath, JSON.stringify(levelSettingsData, null, 2));
  } catch (err) {
    console.error('Error saving leveling data:', err);
  }
}

// Initial Load
loadData();

/**
  * Calculate total XP required for a given level
  * @param {number} level 
  * @returns {number} Needed XP
  */
function getXPForLevel(level) {
  return 5 * (level ** 2) + 50 * level + 100;
}

/**
  * Add XP to a user with a 60-second cooldown
  * @param {string} guildId 
  * @param {string} userId 
  * @returns {object|null} Level up details or null if on cooldown
  */
function addXP(guildId, userId) {
  const cooldownKey = `${guildId}:${userId}`;
  const now = Date.now();
  const cooldownTime = 60000; // 60 seconds

  if (xpCooldowns.has(cooldownKey)) {
    const expiration = xpCooldowns.get(cooldownKey) + cooldownTime;
    if (now < expiration) return null; // On cooldown
  }

  xpCooldowns.set(cooldownKey, now);

  if (!levelsData[guildId]) levelsData[guildId] = {};
  if (!levelsData[guildId][userId]) {
    levelsData[guildId][userId] = { xp: 0, level: 0 };
  }

  const user = levelsData[guildId][userId];
  const gainedXP = Math.floor(Math.random() * 11) + 15; // 15 to 25 XP
  user.xp += gainedXP;

  const oldLevel = user.level;
  let needed = getXPForLevel(user.level);

  let leveledUp = false;
  while (user.xp >= needed) {
    user.xp -= needed;
    user.level += 1;
    leveledUp = true;
    needed = getXPForLevel(user.level);
  }

  saveData();

  if (leveledUp) {
    return {
      leveledUp: true,
      oldLevel,
      newLevel: user.level,
      totalXP: user.xp,
    };
  }

  return null;
}

/**
  * Get a user's stats in a guild
  */
function getUserStats(guildId, userId) {
  if (!levelsData[guildId] || !levelsData[guildId][userId]) {
    return { level: 0, xp: 0, neededXP: getXPForLevel(0), rank: null };
  }

  const user = levelsData[guildId][userId];
  const neededXP = getXPForLevel(user.level);

  // Calculate Rank
  const guildUsers = Object.entries(levelsData[guildId])
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.level - a.level || b.xp - a.xp);

  const rank = guildUsers.findIndex(u => u.id === userId) + 1;

  return {
    level: user.level,
    xp: user.xp,
    neededXP,
    rank: rank > 0 ? rank : null,
  };
}

/**
  * Get Top 10 leaderboard for a guild
  */
function getLeaderboard(guildId) {
  if (!levelsData[guildId]) return [];

  return Object.entries(levelsData[guildId])
    .map(([userId, stats]) => ({ userId, ...stats }))
    .sort((a, b) => b.level - a.level || b.xp - a.xp);
}

/**
  * Level Roles Management
  */
function getLevelRoles(guildId) {
  return levelRolesData[guildId] || {};
}

function addLevelRole(guildId, level, roleId) {
  if (!levelRolesData[guildId]) levelRolesData[guildId] = {};
  levelRolesData[guildId][level] = roleId;
  saveData();
}

function removeLevelRole(guildId, level) {
  if (levelRolesData[guildId] && levelRolesData[guildId][level]) {
    delete levelRolesData[guildId][level];
    saveData();
    return true;
  }
  return false;
}

/**
  * Level Settings Management (Channel notification preference)
  */
function getLevelSettings(guildId) {
  return levelSettingsData[guildId] || { channelId: 'current', enabled: true };
}

function setLevelSettings(guildId, settings) {
  levelSettingsData[guildId] = { ...getLevelSettings(guildId), ...settings };
  saveData();
}

module.exports = {
  addXP,
  getUserStats,
  getLeaderboard,
  getXPForLevel,
  getLevelRoles,
  addLevelRole,
  removeLevelRole,
  getLevelSettings,
  setLevelSettings,
};
