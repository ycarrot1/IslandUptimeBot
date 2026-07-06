const db = require("./database");

const getStatement = db.prepare(
  "SELECT value FROM guild_settings WHERE guild_id = ? AND key = ?"
);
const setStatement = db.prepare(
  `INSERT INTO guild_settings (guild_id, key, value) VALUES (?, ?, ?)
   ON CONFLICT(guild_id, key) DO UPDATE SET value = excluded.value`
);
const deleteStatement = db.prepare(
  "DELETE FROM guild_settings WHERE guild_id = ? AND key = ?"
);
const getAllStatement = db.prepare(
  "SELECT key, value FROM guild_settings WHERE guild_id = ?"
);
const getGuildsWithSettingStatement = db.prepare(
  "SELECT guild_id, value FROM guild_settings WHERE key = ?"
);

// 길드의 특정 설정값 조회 (없으면 defaultValue 반환)
function getSetting(guildId, key, defaultValue) {
  const row = getStatement.get(guildId, key);
  return row ? JSON.parse(row.value) : defaultValue;
}

// 길드의 특정 설정값 저장 (있으면 갱신)
function setSetting(guildId, key, value) {
  setStatement.run(guildId, key, JSON.stringify(value));
}

// 길드의 특정 설정값 삭제 (기본값으로 되돌림)
function deleteSetting(guildId, key) {
  deleteStatement.run(guildId, key);
}

// 길드의 모든 설정을 객체로 조회 (대시보드에서 설정 화면을 그릴 때 사용)
function getAllSettings(guildId) {
  const settings = {};
  for (const row of getAllStatement.all(guildId)) {
    settings[row.key] = JSON.parse(row.value);
  }
  return settings;
}

// 특정 key를 가진 모든 길드의 설정을 조회 (예: 봇 재시작 시 활성화된 업타임 모니터 복원)
function getGuildsWithSetting(key) {
  return getGuildsWithSettingStatement
    .all(key)
    .map((row) => ({ guildId: row.guild_id, value: JSON.parse(row.value) }));
}

module.exports = {
  getSetting,
  setSetting,
  deleteSetting,
  getAllSettings,
  getGuildsWithSetting,
};
