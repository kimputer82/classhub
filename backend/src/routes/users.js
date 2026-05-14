import express from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// 내 정보 조회
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
