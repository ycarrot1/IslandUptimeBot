const { Events } = require("discord.js");

// Discord 클라이언트 및 프로세스 레벨의 에러를 한 곳에서 처리
function setupErrorHandlers(client) {
  // Discord 클라이언트 자체의 에러 이벤트 처리
  client.on(Events.Error, (error) => {
    console.error("Discord client error:", error);
  });

  // 처리되지 않은 프로미스 거부 전역 처리
  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
  });

  // 처리되지 않은 예외(동기 오류) 전역 처리
  process.on("uncaughtException", (error) => {
    console.error("Uncaught exception:", error);
  });
}

module.exports = { setupErrorHandlers };
