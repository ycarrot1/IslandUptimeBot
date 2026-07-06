const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

// SQLite 데이터베이스 파일 경로 (봇 프로세스와 향후 대시보드가 공유할 저장소)
const dbPath = path.join(__dirname, "lunarbot.sqlite");

const db = new DatabaseSync(dbPath);

// 길드별 설정을 key-value 형태로 저장 (설정 종류가 늘어나도 스키마 변경 불필요)
db.exec(`
  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (guild_id, key)
  )
`);

module.exports = db;
