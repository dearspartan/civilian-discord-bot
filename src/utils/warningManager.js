// src/utils/warningManager.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/warnings.json');

// Ensure folder & file exist
const dataDir = path.dirname(filePath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify({}));
}

function loadWarnings() {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveWarnings(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function getWarnings(guildId, userId) {
  const allData = loadWarnings();
  return allData[guildId]?.[userId] || [];
}

async function addWarning(guild, targetUser, moderator, reason) {
  const allData = loadWarnings();
  const guildId = guild.id;
  const userId = targetUser.id;

  if (!allData[guildId]) allData[guildId] = {};
  if (!allData[guildId][userId]) allData[guildId][userId] = [];

  const warningRecord = {
    id: Date.now().toString(36),
    moderatorId: moderator.id,
    moderatorTag: moderator.tag || moderator.user?.tag || moderator.id,
    reason: reason || 'No reason provided',
    timestamp: new Date().toISOString(),
  };

  allData[guildId][userId].push(warningRecord);
  saveWarnings(allData);

  const count = allData[guildId][userId].length;
  let escalationAction = null;

  // Escalation thresholds
  try {
    const member = await guild.members.fetch(userId).catch(() => null);
    if (member) {
      if (count === 3) {
        if (member.moderatable) {
          await member.timeout(60 * 60 * 1000, 'Auto-escalation: 3 Warnings Reached');
          escalationAction = 'Timed out for 1 hour (3 Warnings Reached)';
        }
      } else if (count === 5) {
        if (member.kickable) {
          await member.kick('Auto-escalation: 5 Warnings Reached');
          escalationAction = 'Kicked from server (5 Warnings Reached)';
        }
      } else if (count >= 7) {
        if (member.bannable) {
          await member.ban({ reason: 'Auto-escalation: 7 Warnings Reached' });
          escalationAction = 'Banned from server (7 Warnings Reached)';
        }
      }
    }
  } catch (err) {
    console.error('Warning Escalation Error:', err);
  }

  return {
    count,
    record: warningRecord,
    escalationAction,
  };
}

function clearWarnings(guildId, userId) {
  const allData = loadWarnings();
  const currentCount = allData[guildId]?.[userId]?.length || 0;

  if (allData[guildId] && allData[guildId][userId]) {
    delete allData[guildId][userId];
    saveWarnings(allData);
  }

  return currentCount;
}

module.exports = {
  getWarnings,
  addWarning,
  clearWarnings,
};
