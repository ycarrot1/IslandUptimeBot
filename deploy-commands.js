const fs = require("node:fs");
const path = require("node:path");
const { REST, Routes } = require("discord.js");
const { token, clientId, guildId } = require("./config/env");

// commands/<카테고리>/*.js 중 data(SlashCommandBuilder)를 가진 모듈만 모아 Discord API에 등록
function collectSlashCommandData() {
  const commandsPath = path.join(__dirname, "commands");
  const categories = fs
    .readdirSync(commandsPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  const commandData = [];
  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category.name);
    const commandFiles = fs
      .readdirSync(categoryPath)
      .filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      const command = require(path.join(categoryPath, file));
      if (command?.data?.name) {
        commandData.push(command.data.toJSON());
      }
    }
  }
  return commandData;
}

async function main() {
  if (!clientId) {
    console.error("CLIENT_ID is not set in .env");
    process.exit(1);
  }

  const commandData = collectSlashCommandData();
  const rest = new REST().setToken(token);

  const route = guildId
    ? Routes.applicationGuildCommands(clientId, guildId)
    : Routes.applicationCommands(clientId);

  console.log(
    `Registering ${commandData.length} slash command(s) ${
      guildId ? `to guild ${guildId}` : "globally"
    }...`
  );
  await rest.put(route, { body: commandData });
  console.log("Slash commands registered successfully.");
}

main().catch((error) => {
  console.error("Failed to register slash commands:", error);
  process.exit(1);
});
