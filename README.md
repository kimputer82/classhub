# ClassHub (학급 통합 플랫폼)

학급 활동을 위한 통합 플랫폼입니다. 실시간 오목 게임, 학생 포인트 관리, 교사 지정 매칭 기능을 제공합니다.

## 🚀 시작하기

### 사전 준비
- Node.js (v18 이상 권장)
- PostgreSQL 데이터베이스 (또는 Neon DB 계정)

### 1. 백엔드 설정
```bash
cd backend
npm install
```
`.env` 파일을 생성하고 다음 내용을 입력합니다:
```env
DATABASE_URL="본인의_POSTGRES_URL"
JWT_SECRET="임의의_비밀키"
JWT_EXPIRES_IN="7d"
PORT=4000
FRONTEND_ORIGIN="http://localhost:5173"
```
데이터베이스 마이그레이션 및 클라이언트 생성:
```bash
npx prisma migrate dev
npx prisma generate
```

### 2. 프론트엔드 설정
```bash
cd frontend
npm install
```
`.env` 파일을 생성하고 다음 내용을 입력합니다:
```env
VITE_API_URL="http://localhost:4000/api"
VITE_SOCKET_URL="http://localhost:4000"
```

### 3. 실행
두 개의 터미널에서 각각 실행합니다:
- 백엔드: `cd backend && npm run dev`
- 프론트엔드: `cd frontend && npm run dev`

---

## 🛠 주요 기능
- **인증 시스템**: JWT 기반 로그인 (교사/학생 역할 구분)
- **실시간 오목**: Socket.IO를 이용한 실시간 대전 및 승패 판정
- **매칭 시스템**: 랜덤 매칭 및 교사 강제 매칭 지정
- **포인트 관리**: 승패 결과에 따른 자동 포인트 적립 및 교사 수동 조정
- **예외 처리**: 게임 중 연결 끊김 시 30초 재접속 유예 및 자동 패배 처리

## 📋 테스트 시나리오
1. **관리자 로그인**: `admin1` 계정으로 접속하여 학생 계정 생성
2. **학생 로그인**: 두 개의 브라우저에서 각각 다른 학생 계정으로 접속
3. **랜덤 매칭**: 두 학생이 동시에 '오목 로비'에서 매칭 시작
4. **게임 진행**: 실시간으로 돌을 두고 5목 완성 시 승리 확인
5. **결과 확인**: 포인트 적립 확인 및 대시보드 갱신 확인

## 🌐 배포 가이드
- **Backend**: Render.com 또는 Railway (Node.js 서비스)
- **Frontend**: Vercel 또는 Netlify
- **Database**: Neon (PostgreSQL)
