const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { githubPagesUrl, vpsHost } = require("../../config/env");
const {
  isMonitorActive,
  startMonitor,
  stopMonitor,
} = require("../../services/uptimeMonitor");

// 현재 채널에서 GitHub Pages / VPS 업타임 모니터링을 켜고 끄는 토글 커맨드
module.exports = {
  data: new SlashCommandBuilder()
    .setName("토글업타임")
    .setDescription("이 채널에서 GitHub Pages / VPS 업타임 모니터링을 켜거나 끕니다")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false),

  async execute(interaction) {
    const guildId = interaction.guild.id;

    if (isMonitorActive(guildId)) {
      stopMonitor(guildId);
      await interaction.reply("업타임 모니터링을 종료했습니다.");
      return;
    }

    if (!githubPagesUrl || !vpsHost) {
      await interaction.reply({
        content:
          "모니터링 대상이 설정되어 있지 않습니다. .env의 GITHUB_PAGES_URL, VPS_HOST를 먼저 설정해주세요.",
        ephemeral: true,
      });
      return;
    }

    await interaction.reply("업타임 모니터링을 시작합니다...");
    await startMonitor(interaction.client, guildId, interaction.channel);
  },
};
