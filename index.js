const { Client, Collection, GatewayIntentBits } = require("discord.js");
const { token } = require("./config/env");
const { loadCommands } = require("./handlers/commandHandler");
const { loadEvents } = require("./handlers/eventHandler");
const { setupErrorHandlers } = require("./utils/errorHandler");

// Discord 클라이언트 생성 및 필요한 intent 설정
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, // 서버(길드) 관련 이벤트 받기
    GatewayIntentBits.GuildMessages, // 길드 내 메시지 이벤트 받기
    GatewayIntentBits.MessageContent, // 메시지 내용 접근 허용
  ],
});

// 명령어 모듈을 저장할 컬렉션(키-값 저장소) 생성
client.commands = new Collection();
client.slashCommands = new Collection();

loadCommands(client);
loadEvents(client);
setupErrorHandlers(client);

// 토큰으로 Discord에 로그인 시도
client.login(token).catch((error) => {
  // 로그인 실패 시 에러 출력 및 프로세스 종료
  console.error("Failed to login:", error);
  process.exit(1);
});
