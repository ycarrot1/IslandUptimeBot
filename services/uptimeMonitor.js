const { EmbedBuilder } = require("discord.js");
const { githubPagesUrl, vpsHost, minecraftPort } = require("../config/env");
const {
  getSetting,
  setSetting,
  deleteSetting,
  getGuildsWithSetting,
} = require("../data/guildSettingsRepository");
const { checkGithubPages, checkVps } = require("./statusChecker");

const CHECK_INTERVAL_MS = 60 * 1000;
const MONITOR_KEY = "uptimeMonitor";
const DOWN_ALERT_KEY = "downAlertEnabled";
const ADMIN_ROLE_KEY = "adminRoleId";

// guildId -> { intervalId, channelId, messageId, lastStatus: { githubPages, vps } | null }
const activeMonitors = new Map();

const UP = { label: "정상", emoji: "🟢" };
const DOWN = { label: "다운", emoji: "🔴" };

function statusLine(isUp) {
  const state = isUp ? UP : DOWN;
  return `${state.emoji} ${state.label}`;
}

function buildEmbed({ githubPagesUp, vpsUp }) {
  const allUp = githubPagesUp && vpsUp;

  return new EmbedBuilder()
    .setTitle("서버 업타임 상태")
    .setColor(allUp ? 0x57f287 : 0xed4245)
    .addFields(
      { name: "GitHub Pages", value: statusLine(githubPagesUp), inline: true },
      { name: "VPS (Minecraft)", value: statusLine(vpsUp), inline: true }
    )
    .setFooter({ text: "1분마다 자동 갱신" })
    .setTimestamp();
}

async function sendDownAlert(channel, guildId, { githubPagesUp, vpsUp }, previous) {
  const alertEnabled = getSetting(guildId, DOWN_ALERT_KEY, false);
  if (!alertEnabled || !previous) {
    return;
  }

  const changes = [];
  if (previous.githubPagesUp !== githubPagesUp) {
    changes.push(`GitHub Pages: ${statusLine(githubPagesUp)}`);
  }
  if (previous.vpsUp !== vpsUp) {
    changes.push(`VPS (Minecraft): ${statusLine(vpsUp)}`);
  }
  if (changes.length === 0) {
    return;
  }

  const adminRoleId = getSetting(guildId, ADMIN_ROLE_KEY, null);
  const mention = adminRoleId ? `<@&${adminRoleId}> ` : "";

  await channel.send({
    content: `${mention}⚠️ 상태 변경 감지\n${changes.join("\n")}`,
    allowedMentions: { roles: adminRoleId ? [adminRoleId] : [] },
  });
}

async function runCheck(client, guildId) {
  const monitor = activeMonitors.get(guildId);
  if (!monitor) {
    return;
  }

  const [githubPagesUp, vpsUp] = await Promise.all([
    checkGithubPages(githubPagesUrl),
    checkVps(vpsHost, minecraftPort),
  ]);
  const currentStatus = { githubPagesUp, vpsUp };

  try {
    const channel = await client.channels.fetch(monitor.channelId);
    const message = await channel.messages.fetch(monitor.messageId);
    await message.edit({ embeds: [buildEmbed(currentStatus)] });

    await sendDownAlert(channel, guildId, currentStatus, monitor.lastStatus);
  } catch (error) {
    console.error(`Uptime monitor check failed for guild ${guildId}:`, error);
  }

  monitor.lastStatus = currentStatus;
}

function isMonitorActive(guildId) {
  return activeMonitors.has(guildId);
}

// 채널에 초기 임베드를 만들고, 이후로는 이 메시지를 계속 수정하며 1분마다 상태를 갱신
async function startMonitor(client, guildId, channel) {
  if (isMonitorActive(guildId)) {
    return;
  }

  const message = await channel.send({
    embeds: [buildEmbed({ githubPagesUp: false, vpsUp: false })],
  });

  const monitor = { channelId: channel.id, messageId: message.id, lastStatus: null };
  monitor.intervalId = setInterval(() => runCheck(client, guildId), CHECK_INTERVAL_MS);
  activeMonitors.set(guildId, monitor);

  setSetting(guildId, MONITOR_KEY, {
    channelId: channel.id,
    messageId: message.id,
  });

  await runCheck(client, guildId);
}

function stopMonitor(guildId) {
  const monitor = activeMonitors.get(guildId);
  if (!monitor) {
    return false;
  }

  clearInterval(monitor.intervalId);
  activeMonitors.delete(guildId);
  deleteSetting(guildId, MONITOR_KEY);
  return true;
}

// 봇 재시작 시 이전에 켜져 있던 모니터를 복원
async function restoreMonitors(client) {
  for (const { guildId, value } of getGuildsWithSetting(MONITOR_KEY)) {
    if (activeMonitors.has(guildId) || !value?.channelId || !value?.messageId) {
      continue;
    }

    try {
      const channel = await client.channels.fetch(value.channelId);
      const monitor = {
        channelId: value.channelId,
        messageId: value.messageId,
        lastStatus: null,
      };
      monitor.intervalId = setInterval(
        () => runCheck(client, guildId),
        CHECK_INTERVAL_MS
      );
      activeMonitors.set(guildId, monitor);
      await runCheck(client, guildId);
    } catch (error) {
      console.error(`Failed to restore uptime monitor for guild ${guildId}:`, error);
      deleteSetting(guildId, MONITOR_KEY);
    }
  }
}

module.exports = {
  isMonitorActive,
  startMonitor,
  stopMonitor,
  restoreMonitors,
};
