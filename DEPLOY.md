# 배포 방법 (Render 기준)

1. 이 프로젝트를 GitHub에 올립니다. (`.env` 는 올리지 마세요. `.gitignore` 에 이미 들어 있습니다.)
2. render.com 에서 New → Web Service 로 저장소를 연결합니다.
3. 설정
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
4. Environment 에 `ANTHROPIC_API_KEY` 를 추가합니다. (선택: `RATE_LIMIT_PER_MIN` 기본 20, `DAILY_CALL_LIMIT` 기본 500, `ANTHROPIC_MODEL`)
5. 배포가 끝나면 주소 뒤에 `/healthz` 를 열어 `ok` 가 나오는지 확인합니다.
6. 게임에서 "AI 대사 모드"를 켜고 플레이한 뒤, Render의 Logs 에서 호출 기록을 확인합니다.
   `{"status":200,"inputTokens":..,"outputTokens":..}` 가 보이면 실제 호출이 성공한 것입니다.

내 컴퓨터에서 먼저 확인하려면: `npm run build` → `.env` 에 키를 넣고 `npm start` → http://localhost:3000
(.env 는 `npm run dev` 에서만 읽힙니다. `npm start` 로 확인할 때는 터미널에서 `ANTHROPIC_API_KEY` 환경변수를 지정하세요.)
