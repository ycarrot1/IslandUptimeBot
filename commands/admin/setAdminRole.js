const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { setSetting } = require("../../data/guildSettingsRepository");

// 다운 알림에서 멘션할 관리자 역할을 길드별로 지정
module.exports = {
  data: new SlashCommandBuilder()
    .setName("관리자역할설정")
    .setDescription("다운 알림 시 멘션할 관리자 역할을 지정합니다")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false)
    .addRoleOption((option) =>
      option
        .setName("역할")
        .setDescription("다운 알림에서 멘션할 역할")
        .setRequired(true)
    ),

  async execute(interaction) {
    const role = interaction.options.getRole("역할", true);
    setSetting(interaction.guild.id, "adminRoleId", role.id);
    await interaction.reply(`다운 알림 멘션 역할을 ${role} (으)로 설정했습니다.`);
  },
};
