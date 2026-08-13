# 🛡️ CIVILIAN — Advanced Discord Security, Moderation & Leveling Bot

[![Discord.js](https://img.shields.io/badge/discord.js-v14.14.1-blue.svg?logo=discord&logoColor=white)](https://discord.js.org/)
[![Node.js](https://img.shields.io/badge/node.js-%3E%3D18.0.0-brightgreen.svg?logo=node.js&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Security](https://img.shields.io/badge/protection-Anti--Nuke-red.svg)](#-anti-nuke--server-security)

**Civilian** is a high-performance, feature-complete Discord bot engineered for server security, automated anti-nuke protection, streamlined moderation, leveling & rank rewards, and interactive member utilities. Built with **Node.js** and **Discord.js v14**.

---

## 🌟 Key Features

### 🛡️ Anti-Nuke & Server Security
- **Real-Time Audit Log Inspection**: Detects unauthorized mass member kicks, bans, role deletions, and channel deletions instantly.
- **Auto-Punishment & Target Safeguards**: Automatically revokes administrative privileges or bans malicious actors attempting to nuke server assets.
- **Unauthorized Bot Addition Protection**: Immediately kicks untrusted bots added to the server along with the user who invited them (unless whitelisted).
- **Anti-Spam & Anti-Link Filters**: Auto-detects `@everyone`/mass mention spam and unauthorized Discord invite links with instant 1-hour timeouts.
- **Server Backups**: Create complete snapshot backups of channels, categories, and role configurations with `/backup` and `/restore`.

### 🔨 Moderation & Infraction System
- **3-Channel Streamlined Logging**: Cleanly routes server activity into dedicated `messages`, `moderation`, and `server` audit log channels.
- **Auto-Escalating Warning System**: Track user infractions with auto-punishment thresholds:
  - `3 Warnings` ➔ 1-Hour Timeout
  - `5 Warnings` ➔ Kick from Server
  - `7 Warnings` ➔ Permanent Ban
- **Timed Punishments**: Issue timed bans (`/tempban`) with automated background expiration timers.

### ⭐ Leveling & XP System
- **Anti-Spam XP Engine**: Earn 15–25 XP per message with a 60-second cooldown per user to prevent spam farming.
- **Rank Progress Cards (`/rank`)**: View level, XP progress bar `[▓▓▓▓▓░░░░░]`, total server rank `#`, and XP needed for next level.
- **Interactive Server Leaderboard (`/leaderboard`)**: Browse top 10 server members sorted by Level & XP with interactive `◀️ Prev` and `▶️ Next` page buttons.
- **Automated Level Reward Roles (`/levelroles`)**: Configure milestone level role rewards (e.g. Level 5 ➔ `@Active Member`) that auto-assign when members level up.
- **Level Announcements (`/setleveling`)**: Configure custom announcement channels or toggle level-up notifications.

### 🎨 Interactive Self-Role Panels (`/setup-roles`)
- **Flexible UI Components**: Create self-role assignment embeds using **Interactive Buttons** or **Dropdown Select Menus**.
- **Color Role Mode (Single-Select)**: Selecting a new color role (e.g., Red) automatically removes previous color roles from the member.
- **Multi-Select Mode**: Standard toggle mode for notification and interest roles.
- **Custom Emojis & Banner Images**: Add custom emojis to each role and embed header banner images for a premium look.
- **One-Click Clear**: Built-in `🗑️ Remove All Roles` action for instant role cleanup.

### 📊 Intelligence & Utility
- **Rich `/userinfo`**: Displays account creation date, server join position `#`, top role, and permission summary.
- **Rich `/serverinfo`**: Overview of member counts (human vs bot ratio), channel breakdown, and server boost tier.
- **Interactive `/help`**: Category-based help selector menu guiding new users through all available commands.

---

## 📋 Command Quick Reference

| Command | Type | Description |
| :--- | :---: | :--- |
| `/setupwhitelist` | Slash | Add trusted members or bots to the Anti-Nuke whitelist |
| `/addcoowner` | Slash | Register co-owners with full security bypass permissions |
| `/backup` | Slash | Create a JSON snapshot backup of server channels & roles |
| `/restore` | Slash | Restore server structure from a saved snapshot backup |
| `/setlogs` | Slash | Configure log channels (`messages`, `moderation`, `server`) |
| `/warn` | Slash | Issue a formal warning to a user with auto-escalation |
| `/warnings` | Slash | View warning history and active infraction points for a user |
| `/clearwarns` | Slash | Clear all accumulated warnings for a user |
| `/tempban` | Slash | Temporarily ban a user for a specified duration |
| `/rank` | Slash / Prefix | View your or another user's level, XP, and rank card |
| `/leaderboard` | Slash / Prefix | View top server members by Level & XP with page buttons |
| `/levelroles` | Slash | Configure automated level-up role rewards (`add`, `remove`, `list`) |
| `/setleveling` | Slash | Enable/disable level-up announcements & set custom channel |
| `/setup-roles` | Slash | Create an interactive self-role panel with buttons/dropdowns |
| `/userinfo` | Slash | View detailed account age, join position, and top roles |
| `/serverinfo` | Slash | View server statistics, human/bot breakdown, and boost tier |
| `/help` | Slash / Prefix | Open the interactive command guide menu |
| `!swipe` | Prefix | Steal and upload custom emojis/stickers to your server |
| `!snipe` | Prefix | Retrieve recently deleted messages in the channel |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js v18.0.0](https://nodejs.org/) or higher
- A Discord Bot Token from the [Discord Developer Portal](https://discord.com/developers/applications)

### Installation

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/dearspartan/civilian-discord-bot.git
   cd civilian-discord-bot
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (refer to `.env.example`):
   ```env
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_client_id_here
   CLIENT_SECRET=your_client_secret_here
   PUBLIC_KEY=your_public_key_here
   PREFIX=!
   ```

4. **Deploy Slash Commands**:
   Register all application commands globally with the Discord API:
   ```bash
   npm run deploy
   ```

5. **Start the Bot**:
   ```bash
   npm start
   ```

---

## 🛡️ Required Bot Privileged Intents

To ensure full functionality, enable the following **Privileged Gateway Intents** in the Discord Developer Portal:
- `Server Members Intent` (Guild Members)
- `Message Content Intent` (Message Content)
- `Presence Intent`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/dearspartan/civilian-discord-bot.git/issues).

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
