import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        error: { code: 'UNAUTHORIZED', message: '로그인이 필요합니다.' } 
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, username: true, displayName: true, role: true, totalPoints: true }
    });

    if (!user) {
      return res.status(401).json({ 
        error: { code: 'USER_NOT_FOUND', message: '사용자를 찾을 수 없습니다.' } 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]', error);
    return res.status(401).json({ 
      error: { code: 'INVALID_TOKEN', message: '유효하지 않은 토큰입니다.' } 
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({ 
      error: { code: 'FORBIDDEN', message: '관리자 권한이 필요합니다.' } 
    });
  }
  next();
};
