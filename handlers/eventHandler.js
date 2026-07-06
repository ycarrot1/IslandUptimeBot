const fs = require("node:fs");
const path = require("node:path");

// events/*.js 파일을 읽어 client에 이벤트 리스너로 등록
function loadEvents(client) {
  const eventsPath = path.join(__dirname, "..", "events");
  if (!fs.existsSync(eventsPath)) {
    return;
  }

  const eventFiles = fs
    .readdirSync(eventsPath)
    .filter((file) => file.endsWith(".js"));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);

    // 모듈이 name과 execute 함수를 가지고 있는지 검증
    if (!event?.name || typeof event.execute !== "function") {
      console.warn(`Skipped invalid event module: ${file}`);
      continue;
    }

    if (event.once) {
      client.once(event.name, (...args) => event.execute(client, ...args));
    } else {
      client.on(event.name, (...args) => event.execute(client, ...args));
    }
  }
}

module.exports = { loadEvents };
