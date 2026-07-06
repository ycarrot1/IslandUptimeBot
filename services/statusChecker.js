const net = require("node:net");
const https = require("node:https");
const http = require("node:http");

const CHECK_TIMEOUT_MS = 5000;

// GitHub Pages URL이 정상 응답(2xx/3xx)하는지 HTTP HEAD 요청으로 확인
function checkGithubPages(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }

    let request;
    try {
      const client = url.startsWith("http://") ? http : https;
      request = client.request(
        url,
        { method: "HEAD", timeout: CHECK_TIMEOUT_MS },
        (res) => {
          resolve(res.statusCode >= 200 && res.statusCode < 400);
          res.resume();
        }
      );
    } catch {
      resolve(false);
      return;
    }

    request.on("timeout", () => request.destroy());
    request.on("error", () => resolve(false));
    request.end();
  });
}

// VPS 호스트의 특정 포트가 TCP 연결을 받는지 확인 (마인크래프트 서버 생존 확인)
function checkVps(host, port) {
  return new Promise((resolve) => {
    if (!host || !port) {
      resolve(false);
      return;
    }

    const socket = new net.Socket();
    let settled = false;

    const finish = (result) => {
      if (settled) {
        return;
      }
      settled = true;
      socket.destroy();
      resolve(result);
    };

    socket.setTimeout(CHECK_TIMEOUT_MS);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}

module.exports = { checkGithubPages, checkVps };
