# Team Island 디스코드 봇

`discord.js`로 만든 간단한 디스코드 봇입니다. 다음 기능을 포함합니다:

- 커맨드 핸들링 (`commands/<카테고리>/` 폴더의 모듈화된 커맨드 파일, 접두사 커맨드와 슬래시 커맨드 모두 지원)
- 이벤트 핸들링 (`events/` 폴더의 모듈화된 이벤트 파일)
- 에러 핸들링 (명령어 수준 및 전역 런타임 핸들러)
- 길드별 설정 저장 (SQLite, 향후 웹 대시보드와 공유 예정)
- `ping` 명령어로 응답 및 지연 시간 확인
- `setprefix` 명령어로 서버별 커맨드 접두사 조회/변경 (Manage Server 권한 필요)
- `/토글업타임` 슬래시 커맨드로 GitHub Pages / VPS 업타임을 1분마다 체크해 임베드로 표시 (기존 임베드를 수정하는 방식)
- `/다운알림켜기`, `/다운알림끄기`, `/관리자역할설정` 슬래시 커맨드로 상태 변화 시 관리자 역할 멘션 알림 on/off

## 폴더 구조

- `index.js`: 클라이언트를 생성하고 각 핸들러를 초기화하는 진입점
- `config/env.js`: 환경변수 로드 및 검증 (`DISCORD_TOKEN`, `PREFIX`)
- `handlers/commandHandler.js`: `commands/<카테고리>/*.js`를 읽어 `client.commands`에 등록
- `handlers/eventHandler.js`: `events/*.js`를 읽어 클라이언트 이벤트로 등록
- `events/`: Discord 이벤트 모듈 (`ready.js`, `messageCreate.js` 등)
- `commands/<카테고리>/`: 카테고리별 커맨드 모듈 (예: `commands/utility/ping.js`, `commands/admin/setprefix.js`)
- `utils/errorHandler.js`: Discord 클라이언트 및 전역 프로세스 에러 처리
- `data/database.js`: SQLite(`node:sqlite`) 연결 및 스키마 초기화
- `data/guildSettingsRepository.js`: 길드별 설정 조회/저장/삭제 (`getSetting`, `setSetting`, `deleteSetting`, `getAllSettings`, `getGuildsWithSetting`)
- `services/statusChecker.js`: GitHub Pages(HTTP HEAD) / VPS(TCP 포트) 생존 확인
- `services/uptimeMonitor.js`: 길드별 업타임 모니터 상태 관리 (임베드 생성/수정, 1분 주기 체크, 다운 알림 발송, 재시작 시 복원)
- `deploy-commands.js`: `commands/`에서 슬래시 커맨드(`data` 필드가 있는 모듈)를 모아 Discord API에 등록하는 스크립트 (`npm run deploy`)

### 길드별 설정 저장소

`data/guildSettingsRepository.js`는 길드 ID + key 기준으로 값을 저장하는 key-value
저장소라, 설정 종류가 늘어나도 스키마 변경 없이 바로 사용할 수 있습니다. 이 모듈은
봇 프로세스뿐 아니라 앞으로 만들 React 대시보드의 백엔드에서도 그대로 재사용해서
같은 SQLite 파일(`data/lunarbot.sqlite`, git에는 커밋되지 않음)을 읽고 쓰도록
설계했습니다. `commands/admin/setprefix.js`가 이 저장소를 실제로 읽고 쓰는 예시이자,
"Manage Server 권한을 가진 유저만 서버 설정을 바꿀 수 있다"는 대시보드에서도
재사용할 권한 검증 패턴의 참고 구현입니다.

> `node:sqlite`는 Node.js의 실험적(experimental) 내장 모듈이라 실행 시
> `ExperimentalWarning`이 출력될 수 있습니다 (정상 동작이며, Node.js 22.5 이상 필요).

### 새 커맨드 추가하기

`commands/<카테고리>/` 아래에 파일을 추가하면 자동으로 로드됩니다. 새 카테고리는 폴더를 새로 만들면 됩니다.

- 접두사 커맨드: `name`, `description`, `execute(message, args, client)`를 export
- 슬래시 커맨드: `data`(`SlashCommandBuilder` 인스턴스), `execute(interaction, client)`를 export.
  추가/변경 후에는 `npm run deploy`로 Discord에 등록해야 반영됩니다.

### 새 이벤트 추가하기

`events/`에 `name`(Discord 이벤트명), `once`(선택), `execute(client, ...args)`를
export하는 파일을 추가하면 자동으로 로드됩니다.

## 설정 및 실행

1. 의존성 설치:
   - `npm install`
2. 환경 변수 설정 (`.env`):
   - `DISCORD_TOKEN` (필수)
   - `PREFIX` (선택, 기본값: `!`)
   - `CLIENT_ID` (슬래시 커맨드 등록에 필요, Discord Developer Portal의 Application ID)
   - `GUILD_ID` (선택, 설정 시 해당 길드에만 즉시 등록되어 개발 시 반영이 빠름. 비우면 전역 등록)
   - `GITHUB_PAGES_URL` (업타임 모니터: HTTP로 체크할 GitHub Pages URL)
   - `VPS_HOST` (업타임 모니터: TCP로 체크할 VPS 호스트/IP)
   - `MC_PORT` (선택, 기본값: `25565`. VPS_HOST에서 체크할 포트)
3. 슬래시 커맨드 등록 (환경 변수 변경 시마다 다시 실행):
   - `npm run deploy`
4. 시작:
   - `node .`

## 명령어

- `!ping` (또는 설정한 접두사): 봇 응답 및 API 지연 시간 확인
- `/토글업타임`: 현재 채널에서 업타임 모니터링 시작/종료. 하나의 임베드를 1분마다 수정하며
  GitHub Pages(HTTP)와 VPS(TCP `MC_PORT`) 상태를 🟢 정상 / 🔴 다운 텍스트+색상+원형 이모지로 표시 (Manage Server 권한 필요)
- `/다운알림켜기`, `/다운알림끄기`: 상태 변화 감지 시 관리자 역할을 멘션하는 알림 on/off (Manage Server 권한 필요)
- `/관리자역할설정 <역할>`: 다운 알림에서 멘션할 역할 지정 (Manage Server 권한 필요)
