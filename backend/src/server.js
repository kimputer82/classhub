import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import adminRouter from './routes/admin.js';
import { handleMatchmaking } from './socket/matchmaking.js';
import { handleOmokGame } from './socket/omokGame.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const frontendOrigin = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');

// ── Socket.IO 초기화 및 인증 ────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// 소켓 인증 미들웨어
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('인증 토큰이 없습니다.'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.role = decoded.role;
    next();
  } catch (err) {
    next(new Error('유효하지 않은 토큰입니다.'));
  }
});

// ── 미들웨어 ──────────────────────────────────────────────────
app.use(cors({
  origin: frontendOrigin,
  credentials: true,
}));
app.use(express.json());

// ── 라우트 연결 ───────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/admin', adminRouter);

// ── Socket.IO 이벤트 핸들러 ──────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[Socket] 연결: ${socket.id} (User: ${socket.userId})`);
  
  // 매칭 로직 연결
  handleMatchmaking(io, socket);
  // 게임 로직 연결
  handleOmokGame(io, socket);

  socket.on('disconnect', () => {
    console.log(`[Socket] 해제: ${socket.id}`);
  });
});

// ── 에러 및 404 핸들러 ────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: '요청한 경로를 찾을 수 없습니다.' } });
});

app.use((err, req, res, next) => {
  console.error('[Error]', err);
  res.status(err.status || 500).json({
    error: { code: err.code || 'INTERNAL_ERROR', message: err.message || '서버 오류' },
  });
});

const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`✅ ClassHub 서버 실행 중 → http://localhost:${PORT}`);
});

export { io };
