// src/models/whitelist.js
const mongoose = require('mongoose');

const whitelistSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  ownerId: { type: String, required: true },
  coOwners: { type: [String], default: [] },
  trustedBots: { type: [String], default: [] },
  whitelistedUsers: { type: [String], default: [] },
});

module.exports = mongoose.model('Whitelist', whitelistSchema);
