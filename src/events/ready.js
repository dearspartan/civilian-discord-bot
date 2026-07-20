// src/events/ready.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const guildID = process.env.GUILD_ID;
module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}`);

    const commands = [];
    const commandsPath = path.join(__dirname, '../commands/slash');

    const readCommands = dir => {
      const files = fs.readdirSync(dir, { withFileTypes: true });
      for (const file of files) {
        const fullPath = path.join(dir, file.name);
        if (file.isDirectory()) {
          readCommands(fullPath);
        } else if (file.name.endsWith('.js')) {
          const command = require(fullPath);
          if ('data' in command && 'execute' in command) {
            commands.push(command.data.toJSON());
          } else {
            console.warn(`⚠️ Missing "data" or "execute" in ${file.name}`);
          }
        }
      }
    };

    readCommands(commandsPath);

    // ✅ DEBUG LOG - Confirm which commands are being loaded
    console.log('🔍 Slash commands found:', commands.map(c => c.name));

    // Register with Discord (guild-based for testing)
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    const guildId = guildID; // Replace this with your actual server ID

    try {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guildId),
        { body: commands }
      );
      console.log('✅ Slash commands registered.');
    } catch (error) {
      console.error('❌ Error registering slash commands:', error);
    }
  }
};
