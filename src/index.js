require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

// Initialize client with necessary gateway intents
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions
  ]
});

client.once('ready', () => {
  console.log(`[Nexus] Logged in successfully as ${client.user.tag}!`);
  console.log(`[Nexus] Serving ${client.guilds.cache.size} guild(s).`);
});

// Gateway login
client.login(process.env.DISCORD_TOKEN);
