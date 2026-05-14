import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// ── 로그인 ────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '아이디와 비밀번호를 입력해주세요.' } });
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: '아이디 또는 비밀번호가 틀렸습니다.' } });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: '아이디 또는 비밀번호가 틀렸습니다.' } });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        totalPoints: user.totalPoints
      }
    });
  } catch (error) {
    console.error('[Login Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '로그인 중 오류가 발생했습니다.' } });
  }
});

// ── 내 정보 조회 (사용자 요청에 따라 POST /me 로 구현) ────────
router.post('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// ── 회원가입 (초기 테스트용 - 필요시 사용) ──────────────────
router.post('/signup', async (req, res) => {
  try {
    const { username, password, displayName, role } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, passwordHash, displayName, role: role || 'STUDENT' }
    });
    res.status(201).json({ user: { id: user.id, username: user.username } });
  } catch (error) {
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '회원가입 실패' } });
  }
});

export default router;
