// .env 파일에서 환경변수 로드
require("dotenv").config();

// 환경변수에서 Discord 봇 토큰 읽기
const token = process.env.DISCORD_TOKEN;
// 환경변수에서 명령어 접두사 읽기 (없으면 기본값 "!")
const prefix = process.env.PREFIX ?? "!";

// 슬래시 커맨드 등록(deploy-commands.js)에 필요한 애플리케이션/길드 ID
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

// 업타임 모니터링 대상: GitHub Pages 상태 페이지 URL(HTTP 체크), VPS의 마인크래프트 포트(TCP 체크)
const githubPagesUrl = process.env.GITHUB_PAGES_URL;
const vpsHost = process.env.VPS_HOST;
const minecraftPort = Number(process.env.MC_PORT ?? 25565);

// 토큰이 없으면 에러 출력 후 프로세스 종료
if (!token) {
  console.error("DISCORD_TOKEN is not set.");
  process.exit(1);
}

module.exports = {
  token,
  prefix,
  clientId,
  guildId,
  githubPagesUrl,
  vpsHost,
  minecraftPort,
};
