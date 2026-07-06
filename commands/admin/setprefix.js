const { PermissionsBitField } = require("discord.js");
const { prefix: defaultPrefix } = require("../../config/env");
const {
  getSetting,
  setSetting,
} = require("../../data/guildSettingsRepository");

// 길드 관리자가 서버 전용 커맨드 접두사를 조회/변경하는 예시 설정 커맨드
// (추후 웹 대시보드에서도 같은 guildSettingsRepository를 통해 동일한 값을 다룰 예정)
module.exports = {
  name: "setprefix",
  description: "Show or change this server's command prefix (requires Manage Server)",
  async execute(message, args) {
    if (!message.guild) {
      await message.reply("This command can only be used in a server.");
      return;
    }

    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      await message.reply(
        "You need the Manage Server permission to use this command."
      );
      return;
    }

    const newPrefix = args[0];
    if (!newPrefix) {
      const currentPrefix = getSetting(
        message.guild.id,
        "prefix",
        defaultPrefix
      );
      await message.reply(`Current prefix: \`${currentPrefix}\``);
      return;
    }

    setSetting(message.guild.id, "prefix", newPrefix);
    await message.reply(`Prefix updated to \`${newPrefix}\``);
  },
};
