const { Events } = require("discord.js");
const { restoreMonitors } = require("../services/uptimeMonitor");

// 클라이언트가 준비(로그인 완료)되었을 때 한 번만 실행
module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`Logged in as ${client.user.tag}`);
    await restoreMonitors(client);
  },
};
