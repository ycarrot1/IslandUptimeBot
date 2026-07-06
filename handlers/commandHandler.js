const fs = require("node:fs");
const path = require("node:path");

// commands/<category>/*.js 구조로 커맨드를 읽어 client.commands에 등록
function loadCommands(client) {
  const commandsPath = path.join(__dirname, "..", "commands");
  if (!fs.existsSync(commandsPath)) {
    return;
  }

  // commands 폴더 하위의 카테고리 폴더 목록
  const categories = fs
    .readdirSync(commandsPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory());

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category.name);
    const commandFiles = fs
      .readdirSync(categoryPath)
      .filter((file) => file.endsWith(".js"));

    for (const file of commandFiles) {
      const filePath = path.join(categoryPath, file);
      const command = require(filePath);

      if (typeof command?.execute !== "function") {
        console.warn(
          `Skipped invalid command module: ${category.name}/${file}`
        );
        continue;
      }

      // 커맨드가 속한 카테고리를 폴더명으로 태깅 (도움말/분류용)
      command.category = category.name;

      // data(SlashCommandBuilder)가 있으면 슬래시 커맨드, name이 있으면 접두사 커맨드
      if (command.data?.name) {
        client.slashCommands.set(command.data.name, command);
      } else if (command.name) {
        client.commands.set(command.name, command);
      } else {
        console.warn(
          `Skipped invalid command module: ${category.name}/${file}`
        );
      }
    }
  }
}

module.exports = { loadCommands };
