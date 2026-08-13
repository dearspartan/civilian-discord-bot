// src/models/prefix.js
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/prefix.json');

// Ensure data folder and file exist
const dataDir = path.dirname(filePath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify({}));
}

let prefixCache = null;

const getPrefixes = () => {
  if (prefixCache !== null) return prefixCache;
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    prefixCache = JSON.parse(data);
  } catch (err) {
    prefixCache = {};
  }
  return prefixCache;
};

const savePrefixes = (prefixes) => {
  prefixCache = prefixes;
  fs.writeFileSync(filePath, JSON.stringify(prefixes, null, 2));
};

const getPrefix = (guildId) => {
  const prefixes = getPrefixes();
  return prefixes[guildId] || '!';
};

const setPrefix = (guildId, newPrefix) => {
  const prefixes = getPrefixes();
  prefixes[guildId] = newPrefix;
  savePrefixes(prefixes);
};

const resetPrefix = (guildId) => {
  const prefixes = getPrefixes();
  delete prefixes[guildId];
  savePrefixes(prefixes);
};

module.exports = {
  getPrefix,
  setPrefix,
  resetPrefix
};

