import express from 'express';
import bcrypt from 'bcrypt';
import prisma from '../lib/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// 모든 관리자 라우트에 인증 및 관리자 권한 확인 미들웨어 적용
router.use(requireAuth, requireAdmin);

// 1. 전체 학생 목록 조회 (비밀번호 제외)
router.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        username: true,
        displayName: true,
        totalPoints: true,
        createdAt: true
      },
      orderBy: { username: 'asc' }
    });
    res.json({ users });
  } catch (error) {
    console.error('[Admin Get Users Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '학생 목록을 가져오지 못했습니다.' } });
  }
});

// 2. 새 학생 계정 생성
router.post('/users', async (req, res) => {
  try {
    const { username, password, displayName } = req.body;

    // 검증
    if (!username || !password || !displayName) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '아이디, 비밀번호, 이름을 모두 입력해주세요.' } });
    }

    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ error: { code: 'USER_EXISTS', message: '이미 존재하는 아이디입니다.' } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        username,
        passwordHash,
        displayName,
        role: 'STUDENT'
      },
      select: { id: true, username: true, displayName: true }
    });

    res.status(201).json({ message: '계정이 생성되었습니다.', user });
  } catch (error) {
    console.error('[Admin Create User Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '계정 생성 중 오류가 발생했습니다.' } });
  }
});

// 3. 학생 비밀번호 초기화
router.patch('/users/:id/password', async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 4) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '비밀번호는 최소 4자 이상이어야 합니다.' } });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: parseInt(id) },
      data: { passwordHash }
    });

    res.json({ message: '비밀번호가 성공적으로 변경되었습니다.' });
  } catch (error) {
    console.error('[Admin Reset Password Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '비밀번호 초기화 실패' } });
  }
});

// 4. 학생 포인트 수동 조정 (delta: 더하거나 뺄 값)
router.patch('/users/:id/points', async (req, res) => {
  try {
    const { id } = req.params;
    const { delta } = req.body;

    if (typeof delta !== 'number') {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '올바른 포인트 수치(숫자)를 입력해주세요.' } });
    }

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        totalPoints: {
          increment: delta
        }
      },
      select: { id: true, totalPoints: true }
    });

    res.json({ message: `포인트가 조정되었습니다. (현재: ${user.totalPoints})`, currentPoints: user.totalPoints });
  } catch (error) {
    console.error('[Admin Update Points Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '포인트 조정 실패' } });
  }
});

// 5. 학생 계정 삭제
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 게임 기록도 연쇄적으로 삭제되거나 null 처리되어야 할 수 있음 (Prisma 설정에 따라 다름)
    // 여기서는 단순 삭제만 수행
    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: '사용자 계정이 삭제되었습니다.' });
  } catch (error) {
    console.error('[Admin Delete User Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '계정 삭제 실패' } });
  }
});

// 현재 진행 중인 소켓 연결을 찾기 위해 io 객체가 필요합니다.
import { io } from '../server.js';
import { v4 as uuidv4 } from 'uuid';
import { isUserInGame } from '../socket/omokGame.js';

router.post('/match', async (req, res) => {
  try {
    const { userIdA, userIdB } = req.body;

    if (!userIdA || !userIdB || userIdA === userIdB) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '올바른 두 학생을 선택해주세요.' } });
    }

    const [userA, userB] = await Promise.all([
      prisma.user.findUnique({ where: { id: userIdA }, select: { id: true, displayName: true } }),
      prisma.user.findUnique({ where: { id: userIdB }, select: { id: true, displayName: true } })
    ]);

    if (!userA || !userB) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: '사용자를 찾을 수 없습니다.' } });
    }

    if (isUserInGame(userIdA) || isUserInGame(userIdB)) {
      return res.status(400).json({ error: { code: 'ALREADY_IN_GAME', message: '이미 게임 중인 학생이 포함되어 있습니다.' } });
    }

    const roomId = `admin_${uuidv4()}`;

    // 해당 유저들의 소켓을 찾아 이벤트 전송
    // (이 로직은 모든 소켓을 순회하므로 규모가 커지면 별도 Map 관리가 필요함)
    const sockets = await io.fetchSockets();
    const socketA = sockets.find(s => s.userId === userIdA);
    const socketB = sockets.find(s => s.userId === userIdB);

    if (!socketA || !socketB) {
      return res.status(400).json({ error: { code: 'OFFLINE', message: '두 학생이 모두 온라인 상태여야 매칭이 가능합니다.' } });
    }

    // 소켓 이벤트 전송
    socketA.emit('match:assigned', { roomId, opponent: userB });
    socketB.emit('match:assigned', { roomId, opponent: userA });

    res.json({ message: '매칭이 생성되었습니다.', roomId });
  } catch (error) {
    console.error('[Admin Match Error]', error);
    res.status(500).json({ error: { code: 'SERVER_ERROR', message: '매칭 생성 중 오류가 발생했습니다.' } });
  }
});

// 활성 매칭 목록 (플레이스홀더)
router.get('/matches/active', async (req, res) => {
  res.json({ matches: [] }); 
});

export default router;
