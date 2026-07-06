const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const {
  getSetting,
  setSetting,
} = require("../../data/guildSettingsRepository");

// 상태 변경 감지 시 관리자 역할을 멘션하는 다운 알림을 켠다
module.exports = {
  data: new SlashCommandBuilder()
    .setName("다운알림켜기")
    .setDescription("VPS/GitHub Pages 상태 변경 시 관리자 역할을 멘션하는 알림을 켭니다")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const guildId = interaction.guild.id;
    setSetting(guildId, "downAlertEnabled", true);

    const adminRoleId = getSetting(guildId, "adminRoleId", null);
    const warning = adminRoleId
      ? ""
      : "\n⚠️ 멘션할 관리자 역할이 아직 설정되지 않았습니다. `/관리자역할설정`으로 지정해주세요.";

    await interaction.reply(`다운 알림을 켰습니다.${warning}`);
  },
};
