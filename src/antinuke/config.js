module.exports = {
  whitelist: ['OwnerID1', 'OwnerID2'], // Add trusted user IDs here
  thresholds: {
    channelDelete: 3,
    roleDelete: 3,
    banAdd: 3,
    timeFrame: 10000, // 10 seconds
  },
};
