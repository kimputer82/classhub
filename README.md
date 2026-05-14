# ClassHub 🎮

> 학급 통합 활동 플랫폼 — 한 학년(약 100명) 학생들이 사용하는 통합 웹사이트

## 프로젝트 소개

ClassHub는 학급 학생들이 하나의 계정으로 로그인하여 여러 미니 게임/도구를 이용하고, 활동 결과를 통합 포인트로 기록하는 플랫폼입니다.

### MVP 기능
- 학생 로그인 (아이디/비밀번호, JWT 인증)
- 학생 대시보드 (통합 포인트 표시, 매칭 알림)
- **온라인 오목 게임** (랜덤 매칭 / 관리자 지정 매칭, 실시간 Socket.IO 대전)
- 관리자 페이지 (학생 계정 관리, 포인트 조정, 매칭 지정)

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | React + Vite + React Router + Zustand + Axios + Socket.IO Client |
| 백엔드 | Node.js + Express + Socket.IO |
| ORM | Prisma |
| 데이터베이스 | PostgreSQL (개발: 로컬, 배포: Neon) |
| 인증 | bcrypt + JWT |
| 배포 | Vercel (프론트) + Render (백엔드) + Neon (DB) |

## 폴더 구조

```
classhub/
├── frontend/          # React + Vite
│   └── src/
│       ├── api/       # REST API 호출
│       ├── components/# 공통 컴포넌트
│       ├── pages/     # 페이지 컴포넌트
│       ├── socket/    # Socket.IO 클라이언트
│       └── store/     # Zustand 스토어
│
├── backend/           # Express + Prisma + Socket.IO
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── game/      # 오목 게임 로직
│       ├── middleware/ # JWT 인증 미들웨어
│       ├── routes/    # REST API 라우트
│       └── socket/    # Socket.IO 이벤트 핸들러
│
├── .gitignore
├── PRD.md
└── README.md
```

## 로컬 개발 환경 설정

### 사전 요구사항
- Node.js 18 이상
- PostgreSQL (로컬) 또는 Neon 계정

### 1. 저장소 클론
```bash
git clone <repository-url>
cd classhub
```

### 2. 백엔드 설정
```bash
cd backend

# 환경변수 설정
cp .env.example .env
# .env 파일에서 DATABASE_URL, JWT_SECRET 등 설정

# 패키지 설치
npm install

# DB 마이그레이션 + Prisma 클라이언트 생성
npx prisma migrate dev --name init
npx prisma generate

# 개발 서버 실행
npm run dev
```

### 3. 프론트엔드 설정
```bash
cd frontend

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

### 4. 접속
- 프론트엔드: http://localhost:5173
- 백엔드 API: http://localhost:4000

## 환경변수 (.env)

`backend/.env` 파일에 다음 항목을 설정하세요:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET="your-secret-key-here"
PORT=4000
CLIENT_URL="http://localhost:5173"
```

> ⚠️ `.env` 파일은 절대 Git에 커밋하지 마세요.

## 포인트 규칙 (오목)

| 결과 | 포인트 |
|------|--------|
| 승리 | +10 |
| 패배 | +2 (참여 보상) |
| 무승부 | +5 |

## 개발 마일스톤

- [x] 1단계: 프로젝트 셋업
- [ ] 2단계: DB 스키마 + Prisma 마이그레이션
- [ ] 3단계: 로그인 API + JWT 인증
- [ ] 4단계: 관리자 기능
- [ ] 5단계: 대시보드 UI
- [ ] 6단계: Socket.IO + 매칭 시스템
- [ ] 7~10단계: 오목 게임 풀 구현
- [ ] 11단계: 배포 (Vercel + Render + Neon)
- [ ] 12단계: 테스트 및 버그 수정
