const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { setSetting } = require("../../data/guildSettingsRepository");

// 상태 변경 다운 알림을 끈다
module.exports = {
  data: new SlashCommandBuilder()
    .setName("다운알림끄기")
    .setDescription("VPS/GitHub Pages 상태 변경 알림을 끕니다")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    setSetting(interaction.guild.id, "downAlertEnabled", false);
    await interaction.reply("다운 알림을 껐습니다.");
  },
};
