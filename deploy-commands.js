// deploy-commands.js
require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'src/commands/slash');

const readCommands = (dir) => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    const fullPath = path.join(dir, file.name);
    if (file.isDirectory()) {
      readCommands(fullPath);
    } else if (file.name.endsWith('.js')) {
      const command = require(fullPath);
      if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
        console.log(`📌 Loaded slash command for deploy: ${command.data.name}`);
      } else {
        console.warn(`⚠️ Missing "data" or "execute" in ${file.name}`);
      }
    }
  }
};

readCommands(commandsPath);

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

if (!token || !clientId) {
  console.error('❌ DISCORD_TOKEN and CLIENT_ID are required in .env file.');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  try {
    // If GUILD_ID is provided in .env, wipe old guild commands to remove duplicate slash commands
    if (guildId) {
      console.log(`🧹 Wiping old guild-specific commands for Guild (${guildId})...`);
      await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: [] }
      );
      console.log(`✅ Guild-specific commands purged.`);
    }

    console.log(`⏳ Deploying ${commands.length} global application (/) commands...`);
    await rest.put(
      Routes.applicationCommands(clientId),
      { body: commands }
    );
    console.log(`✅ Successfully registered ${commands.length} global slash commands.`);
    console.log(`💡 Tip: If Discord UI still shows old cached duplicates, press Ctrl + R to reload Discord.`);
  } catch (error) {
    console.error('❌ Error deploying slash commands:', error);
  }
})();

