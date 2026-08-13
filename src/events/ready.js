// src/events/ready.js
const { REST, Routes } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}`);
    console.log(`🤖 Civilian is online and serving ${client.guilds.cache.size} guild(s).`);

    // Purge old guild-level slash commands for joined guilds to prevent duplicate UI command listings
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    client.guilds.cache.forEach(async (guild) => {
      try {
        await rest.put(
          Routes.applicationGuildCommands(client.user.id, guild.id),
          { body: [] }
        );
      } catch (err) {
        // Ignore guild command purge errors
      }
    });
  }
};


