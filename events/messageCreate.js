const { Events } = require("discord.js");
const { prefix: defaultPrefix } = require("../config/env");
const { getSetting } = require("../data/guildSettingsRepository");

// 새 메시지가 생성될 때마다 실행되어 접두사 커맨드를 파싱하고 실행
module.exports = {
  name: Events.MessageCreate,
  once: false,
  async execute(client, message) {
    if (message.author.bot) {
      return;
    }

    // 길드별로 저장된 접두사가 있으면 사용, 없으면 기본 접두사 사용
    const prefix = message.guild
      ? getSetting(message.guild.id, "prefix", defaultPrefix)
      : defaultPrefix;

    if (!message.content.startsWith(prefix)) {
      return;
    }

    // 접두사 제거 → 공백 제거 → 공백으로 분할해 인자 배열 생성
    const args = message.content.slice(prefix.length).trim().split(/\s+/);
    // 첫 요소를 꺼내 명령어 이름으로 사용 (소문자로 변환)
    const commandName = args.shift()?.toLowerCase();
    if (!commandName) {
      return;
    }

    // 컬렉션에서 해당 이름의 커맨드 객체 가져오기
    const command = client.commands.get(commandName);
    if (!command) {
      return;
    }

    try {
      await command.execute(message, args, client);
    } catch (error) {
      console.error(`Error executing command "${commandName}":`, error);
      await message.reply("An error occurred while running that command.");
    }
  },
};
