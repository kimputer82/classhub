# 학급 통합 사이트 PRD (Product Requirements Document)

> **버전:** v0.3  
> **작성일:** 2026-05-14  
> **개발 환경:** Google Antigravity

---

## 1. 프로젝트 개요

### 1.1 프로젝트명
학급 통합 활동 플랫폼 (가칭: ClassHub)

### 1.2 목적
한 학년(약 100명) 학생들이 사용할 수 있는 통합 웹사이트를 구축한다. 학생들은 하나의 계정으로 로그인하여 여러 미니 게임/도구를 이용할 수 있고, 활동 결과는 통합 포인트로 기록된다.

### 1.3 핵심 가치
- **단일 진입점**: 여러 학급 활동 도구를 한 곳에서 제공
- **개인화된 경험**: 학생별 대시보드와 누적 포인트 제공
- **확장 가능한 구조**: 추후 새로운 게임/도구를 쉽게 추가 가능
- **실시간 상호작용**: 학생들이 각자의 기기에서 함께 활동

### 1.4 MVP 범위
초기 버전에는 **온라인 오목 게임** 하나만 포함하되, 추후 다른 게임/도구가 추가될 수 있는 구조로 설계한다.

---

## 2. 사용자 정의

### 2.1 사용자 역할

| 역할 | 설명 | 권한 |
|------|------|------|
| **학생 (Student)** | 학년 소속 학생 (약 100명) | 로그인, 대시보드 조회, 게임 플레이, 본인 포인트 조회 |
| **관리자 (Admin)** | 교사 | 전체 학생 계정 관리, 비밀번호 초기화, 포인트 조회/수정, **게임 매칭 지정** |

### 2.2 예상 사용 규모
- 동시 접속자: 최대 약 30~50명 (한 학급 단위 수업 시)
- 전체 사용자: 약 100명 (한 학년)

---

## 3. 주요 기능

### 3.1 회원 인증

#### 3.1.1 로그인
- 학생은 **아이디 + 비밀번호**로 로그인
- 아이디 형식: 학번 또는 교사가 부여한 간단한 ID (예: `2026-001`)
- 비밀번호는 서버에 **bcrypt로 해싱**하여 저장
- 로그인 성공 시 **JWT 토큰** 발급

#### 3.1.2 관리자 기능
- 관리자 전용 페이지에서 학생 목록 조회
- 특정 학생의 **비밀번호 초기화/수정** 기능
- 학생 계정 추가/삭제 기능
- **학생 간 게임 매칭 지정** (자세한 내용은 3.4.2 참고)
- 포인트 조회/수정

### 3.2 대시보드

학생이 로그인 후 가장 먼저 보게 되는 화면.

- 환영 메시지 (예: "○○○님, 환영합니다")
- **통합 포인트 표시** (크게, 눈에 띄게)
- 이용 가능한 게임/도구 목록 (카드 형태)
- **현재 본인에게 지정된 매칭이 있는지 알림** (있다면 "지금 입장하기" 버튼)
- 최근 활동 기록 (선택 사항)

### 3.3 포인트 시스템

- **용도**: 단순 기록용 (MVP 단계에서는 상품 교환·랭킹 등 없음)
- 각 게임에서 일정 조건 충족 시 포인트 적립
- 포인트는 학생 계정에 누적되어 대시보드에 표시
- 관리자는 필요 시 수동으로 포인트 조정 가능

### 3.4 오목 게임 (MVP — 온라인 대전)

#### 3.4.1 기본 규칙
- **인원**: 2인 (학생 vs 학생)
- **방식**: 온라인 실시간 대전 (각자 본인 기기/계정으로 접속)
- **규칙**: 표준 오목 (15×15 보드, 5목 승리)
- **포인트 지급 규칙**:
  - 승리: +10 포인트
  - 패배: +2 포인트 (참여 보상)
  - 무승부: +5 포인트

#### 3.4.2 매칭 방식 (두 가지 모두 지원)

##### A) 랜덤 매칭
- 학생이 "랜덤 대전" 버튼 클릭 → 대기열(matchmaking queue)에 등록
- 다른 대기 중인 학생과 자동으로 매칭
- 대기 중일 때 "대기 중..." 표시 + 대기 취소 가능
- 30초간 매칭되지 않으면 "현재 대기자가 없습니다" 안내

##### B) 관리자 지정 매칭
- 관리자 페이지에서 학생 목록 중 2명을 선택해 매칭 생성
- 매칭이 생성되면 두 학생의 대시보드에 알림 표시
- 학생이 "입장하기" 버튼을 클릭하면 게임 방으로 이동
- 두 학생이 모두 입장하면 게임 시작
- 한 명이 일정 시간(예: 3분) 내 입장하지 않으면 매칭 자동 취소

#### 3.4.3 게임 진행 흐름
1. 두 학생 모두 게임 방 입장
2. 선/후공 결정 (랜덤 또는 점수 낮은 쪽 선공 등 — 추후 결정)
3. 턴 진행 — 서버가 누구 차례인지 검증
4. 한 쪽이 5목 완성 또는 항복/연결 종료 시 게임 종료
5. 결과에 따라 포인트 적립 → DB에 게임 기록 저장
6. 결과 화면 표시 후 대시보드로 복귀

#### 3.4.4 예외 처리
- **연결 끊김**: 30초 내 재접속 가능, 그 이상 끊기면 자동 패배 처리
- **항복 버튼**: 게임 중 항복 가능 → 자동 패배 처리
- **무효 처리**: 양측 모두 30초 내 응답 없으면 무효 게임으로 처리 (포인트 변동 없음)

---

## 4. 화면 흐름 (User Flow)

```
[로그인 화면]
     │
     ├─(학생)──→ [대시보드]
     │              │
     │              ├─→ [오목 게임 메뉴]
     │              │       ├─ 랜덤 매칭 ──→ [대기 화면] ──→ [게임 방]
     │              │       └─ 지정 매칭 알림 ──→ [게임 방]
     │              │
     │              └─→ [게임 방] ──→ [결과 화면] ──→ [대시보드]
     │
     └─(관리자)→ [관리자 페이지]
                    ├─ 학생 목록 조회
                    ├─ 비밀번호 초기화
                    ├─ 포인트 조회/수정
                    └─ 게임 매칭 지정 (학생 2명 선택 → 매칭 생성)
```

---

## 5. 기술 스택 (확정)

### 5.1 전체 구성

| 영역 | 기술 | 비고 |
|------|------|------|
| **프론트엔드** | React + Vite | 빠른 개발 서버, 컴포넌트 기반 구조 |
| **상태 관리** | Zustand 또는 React Context | 로그인 정보, 포인트, 게임 상태 관리 |
| **라우팅** | React Router | 페이지 간 이동 |
| **HTTP 통신** | Axios | 일반 REST API 호출 |
| **실시간 통신** | **Socket.IO Client** | 게임 매칭 + 실시간 대전 |
| **백엔드** | Node.js + Express | REST API 서버 |
| **실시간 서버** | **Socket.IO Server** | Express 위에서 동작 |
| **ORM** | Prisma | PostgreSQL과 타입 안전하게 통신 |
| **데이터베이스** | PostgreSQL | 학생/포인트/게임 기록 영구 저장 |
| **인증** | bcrypt + JWT | 비밀번호 해싱 + 토큰 기반 인증 |
| **CORS 처리** | cors 미들웨어 | 프론트-백 도메인 분리 환경 대응 |
| **환경변수 관리** | dotenv | DB 접속 정보 등 보안 정보 관리 |

### 5.2 실시간 통신 구조 (Socket.IO 추가)

```
[학생 A 브라우저] ⇄ Socket.IO ⇄ [Express + Socket.IO 서버] ⇄ Socket.IO ⇄ [학생 B 브라우저]
                                          │
                                          ▼
                                    [PostgreSQL]
                                  (게임 결과 저장)
```

- 게임 진행 중인 데이터(보드 상태, 턴 정보)는 서버 메모리에 보관
- 게임 종료 시점에만 PostgreSQL에 결과 저장
- 매칭 정보(대기 중 학생, 지정 매칭)는 서버 메모리에서 관리

### 5.3 폴더 구조 예시

```
classhub/
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── components/        # 공통 컴포넌트
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── OmokLobby.jsx  # 매칭 화면
│   │   │   ├── OmokGame.jsx   # 실제 게임 화면
│   │   │   ├── OmokResult.jsx # 결과 화면
│   │   │   └── AdminPage.jsx
│   │   ├── api/               # REST API 호출 함수
│   │   ├── socket/            # Socket.IO 클라이언트
│   │   ├── store/             # Zustand 스토어
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                   # Express + Prisma + Socket.IO
│   ├── src/
│   │   ├── routes/            # REST API 라우트
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   ├── points.js
│   │   │   └── admin.js       # 관리자 기능 (매칭 지정 포함)
│   │   ├── socket/            # Socket.IO 이벤트 핸들러
│   │   │   ├── matchmaking.js # 매칭 로직
│   │   │   └── omokGame.js    # 게임 진행 로직
│   │   ├── middleware/        # 인증 미들웨어 등
│   │   ├── game/              # 게임 로직 (승부 판정 등)
│   │   │   └── omokRules.js
│   │   └── server.js
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env
│   └── package.json
│
└── README.md
```

---

## 6. 데이터 모델 (Prisma 스키마)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            Int           @id @default(autoincrement())
  username      String        @unique
  passwordHash  String
  displayName   String
  role          Role          @default(STUDENT)
  totalPoints   Int           @default(0)
  createdAt     DateTime      @default(now())
  gameRecords   GameRecord[]
}

model GameRecord {
  id            Int       @id @default(autoincrement())
  userId        Int
  user          User      @relation(fields: [userId], references: [id])
  opponentId    Int?      // 상대방 ID (온라인 대전 추적용)
  gameType      String    // 예: "omok"
  result        String    // "win" | "lose" | "draw"
  pointsEarned  Int
  matchType     String    // "random" | "admin_assigned"
  playedAt      DateTime  @default(now())
}

enum Role {
  STUDENT
  ADMIN
}
```

> **참고**: 진행 중인 게임 정보(보드 상태, 매칭 대기열 등)는 DB에 저장하지 않고 **서버 메모리**에서 관리. 서버 재시작 시 사라져도 무방한 휘발성 데이터이므로 성능 최적화.

---

## 7. 실시간 통신 이벤트 명세 (Socket.IO)

### 7.1 매칭 관련 이벤트

| 방향 | 이벤트명 | 데이터 | 설명 |
|------|----------|--------|------|
| Client → Server | `match:random` | `{ userId }` | 랜덤 매칭 대기열 등록 |
| Client → Server | `match:cancel` | `{ userId }` | 대기 취소 |
| Server → Client | `match:found` | `{ roomId, opponent }` | 매칭 성공 알림 |
| Server → Client | `match:assigned` | `{ roomId, opponent }` | 관리자가 지정한 매칭 알림 |

### 7.2 게임 진행 이벤트

| 방향 | 이벤트명 | 데이터 | 설명 |
|------|----------|--------|------|
| Client → Server | `game:join` | `{ roomId, userId }` | 게임 방 입장 |
| Server → Client | `game:start` | `{ board, firstPlayer }` | 게임 시작 알림 |
| Client → Server | `game:move` | `{ roomId, x, y }` | 돌 놓기 |
| Server → Client | `game:update` | `{ board, nextTurn }` | 보드 상태 갱신 |
| Server → Client | `game:end` | `{ winner, pointsEarned }` | 게임 종료 |
| Client → Server | `game:surrender` | `{ roomId }` | 항복 |
| Server → Client | `game:opponent_disconnected` | `{}` | 상대 연결 끊김 알림 |

### 7.3 관리자 매칭 지정 API (REST)

| Method | 경로 | 설명 |
|--------|------|------|
| POST | `/api/admin/match` | 두 학생 ID로 매칭 생성 (body: `{ userIdA, userIdB }`) |
| GET | `/api/admin/matches/active` | 현재 진행/대기 중인 매칭 목록 조회 |
| DELETE | `/api/admin/match/:id` | 매칭 취소 |

매칭이 생성되면 서버는 해당 두 학생에게 Socket.IO로 `match:assigned` 이벤트를 푸시한다.

---

## 8. 배포 환경 (무료 조합)

| 영역 | 서비스 | 무료 티어 특징 | 주의 사항 |
|------|--------|----------------|-----------|
| **프론트엔드** | **Vercel** | 개인 프로젝트 무료, GitHub 연동 자동 배포 | 신용카드 불필요 |
| **백엔드** | **Render** | Node.js 자동 빌드, **WebSocket 지원** | 15분 비활성 시 슬립 (수업 시작 시 한 번만 깨우면 됨) |
| **데이터베이스** | **Neon** | 무료 PostgreSQL 0.5GB, 영구 보관 | Render의 무료 PostgreSQL은 30일 후 삭제되므로 ❌ |

> **Socket.IO와 Render 호환성**: Render는 WebSocket을 지원하므로 Socket.IO가 정상 동작합니다. 다만 무료 티어의 슬립 모드 때문에 수업 시작 전 백엔드를 한 번 깨워주는 것이 좋습니다.

### 8.1 슬립 모드 대응 팁
- 수업 시작 5분 전 백엔드 URL에 한 번 접속 → 서버 깨우기
- 또는 **UptimeRobot** 같은 무료 핑 서비스로 5분마다 자동 헬스체크 호출

---

## 9. 비기능 요구사항

### 9.1 보안
- 비밀번호는 **bcrypt 해싱** 필수 (평문 저장 절대 금지)
- 관리자 라우트 + Socket.IO 이벤트 모두 JWT 토큰 + 권한 검증
- **게임 로직은 서버에서 검증**: 클라이언트만 믿으면 학생이 보드 조작 가능 → 모든 돌 놓기는 서버에서 유효성 검사
- HTTPS 사용 (Vercel/Render 기본 제공)
- 환경변수(`.env`)는 Git에 절대 커밋 금지

### 9.2 성능
- 동시 게임 약 10~15 세션 (학급 30명 기준) 처리 가능
- 페이지 로딩 3초 이내
- 게임 중 돌 놓기 → 상대 화면 갱신까지 1초 이내

### 9.3 사용성
- 학생도 쉽게 사용할 수 있는 직관적인 UI
- 모바일 환경 고려 (반응형 디자인) — 단, 오목 게임은 PC/태블릿 권장

---

## 10. MVP 범위 정리

### 10.1 MVP에 포함 ✅
- 학생 로그인 (아이디/비밀번호)
- 관리자 계정 및 비밀번호 관리 기능
- 학생 대시보드 (이름, 통합 포인트, 매칭 알림)
- **온라인 오목 게임**
  - 랜덤 매칭
  - 관리자 지정 매칭
  - 실시간 대전 (Socket.IO)
  - 연결 끊김/항복 처리
- 게임 결과에 따른 포인트 적립
- 게임 기록 저장
- 관리자 매칭 지정 페이지

### 10.2 MVP 이후 (향후 확장)
- 추가 게임/도구 (퀴즈, 타자 연습, 출석 체크, 룰렛 등)
- 친구 초대 매칭 (방 코드 방식)
- 토너먼트 모드
- 관전 기능
- 랭킹 보드
- 포인트 활용 기능 (상품 교환, 게임 입장료 등)
- 학생 본인의 비밀번호 변경 기능
- 통계 대시보드 (관리자용)
- 게임 리플레이 저장/재생

---

## 11. 개발 마일스톤

| 단계 | 내용 | 예상 기간 |
|------|------|-----------|
| 1단계 | 프로젝트 셋업 (Vite + Express 폴더 구조, Prisma 초기화) | 1~2일 |
| 2단계 | DB 스키마 작성 + Neon 연결 + 마이그레이션 | 1일 |
| 3단계 | 회원가입/로그인 API + JWT 인증 미들웨어 | 2일 |
| 4단계 | 관리자 기능 (학생 목록, 비밀번호 초기화, 포인트 조정) | 2일 |
| 5단계 | 대시보드 화면 + 포인트 표시 | 1~2일 |
| 6단계 | **Socket.IO 셋업 + 매칭 시스템** (랜덤 + 관리자 지정) | 3~4일 |
| 7단계 | **오목 게임 로직** (보드, 5목 판정, 턴 관리) | 3~5일 |
| 8단계 | **실시간 게임 진행** (Socket.IO 이벤트 연동) | 3~4일 |
| 9단계 | 예외 처리 (연결 끊김, 항복, 무효 처리) | 2일 |
| 10단계 | 포인트 적립 연동 + 게임 기록 저장 | 1~2일 |
| 11단계 | 배포 (Vercel + Render + Neon) | 1일 |
| 12단계 | 테스트 및 버그 수정 | 2~3일 |

**총 예상 기간: 약 4~6주**

> 온라인 대전이 포함되면서 로컬 2인 대비 약 2주 정도 추가됩니다. Socket.IO 학습 + 매칭 시스템 + 실시간 동기화 + 예외 처리가 핵심 작업입니다.

---

## 12. 시작 시 필요한 설치 명령어

### 12.1 프론트엔드
```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install react-router-dom axios zustand socket.io-client
```

### 12.2 백엔드
```bash
mkdir backend && cd backend
npm init -y
npm install express cors dotenv bcrypt jsonwebtoken socket.io
npm install -D nodemon
npm install prisma @prisma/client
npx prisma init
```

### 12.3 Prisma 마이그레이션
```bash
# schema.prisma 작성 후
npx prisma migrate dev --name init
npx prisma generate
```
