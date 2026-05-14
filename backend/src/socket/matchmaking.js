import { v4 as uuidv4 } from 'uuid';
import prisma from '../lib/prisma.js';
import { isUserInGame } from './omokGame.js';

// 대기열: { userId: socket }
const waitingQueue = new Map();

export const handleMatchmaking = (io, socket) => {
  // ── 랜덤 매칭 신청 ──────────────────────────────────────────
  socket.on('match:random', async ({ userId }) => {
    // 1. 이미 대기 중인지 확인
    if (waitingQueue.has(userId)) return;

    // 2. 이미 게임 중인지 확인
    if (isUserInGame(userId)) {
      socket.emit('match:error', { message: '이미 진행 중인 게임이 있습니다.' });
      return;
    }

    // 3. 대기열에 다른 사람이 있다면 매칭 진행
    if (waitingQueue.size > 0) {
      const [opponentId, opponentSocket] = waitingQueue.entries().next().value;
      waitingQueue.delete(opponentId);

      const roomId = `room_${uuidv4()}`;
      
      // 상대방 정보 가져오기
      const [me, opponent] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { id: true, displayName: true } }),
        prisma.user.findUnique({ where: { id: opponentId }, select: { id: true, displayName: true } })
      ]);

      // 두 소켓을 같은 방에 입장시킴
      socket.join(roomId);
      opponentSocket.join(roomId);

      // 양측에 매칭 완료 알림
      io.to(socket.id).emit('match:found', { roomId, opponent });
      io.to(opponentSocket.id).emit('match:found', { roomId, opponent: me });
      
      console.log(`[Match] 랜덤 매칭 성공: ${me.displayName} vs ${opponent.displayName} (Room: ${roomId})`);
    } else {
      // 대기열에 아무도 없으면 등록
      waitingQueue.set(userId, socket);
      socket.emit('match:waiting', { message: '상대방을 기다리는 중입니다...' });
      console.log(`[Match] 대기열 등록: User ${userId}`);
    }
  });

  // ── 매칭 취소 ──────────────────────────────────────────────
  socket.on('match:cancel', ({ userId }) => {
    waitingQueue.delete(userId);
    console.log(`[Match] 대기 취소: User ${userId}`);
  });

  // ── 연결 해제 시 대기열에서 제거 ───────────────────────────
  socket.on('disconnect', () => {
    // userId로 찾아서 제거
    for (const [uid, s] of waitingQueue.entries()) {
      if (s.id === socket.id) {
        waitingQueue.delete(uid);
        break;
      }
    }
  });
};
