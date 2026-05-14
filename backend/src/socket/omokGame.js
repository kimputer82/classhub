import prisma from '../lib/prisma.js';
import { createEmptyBoard, isValidMove, placeStone, checkWin, detectDraw } from '../game/omokRules.js';

// 활성 게임 상태 (roomId -> gameState)
const activeGames = new Map();

// 유저가 게임 중인지 확인
export const isUserInGame = (userId) => {
  for (const game of activeGames.values()) {
    if (game.status === 'playing' && game.players.some(p => p.userId === userId)) {
      return true;
    }
  }
  return false;
};

// 연결 끊김 타이머 관리 (userId -> timeout)
const disconnectTimeouts = new Map();

export const handleOmokGame = (io, socket) => {
  
  // 1. 게임 방 입장
  socket.on('game:join', ({ roomId, userId }) => {
    socket.join(roomId);
    
    // 연결 끊김 복구 확인
    if (disconnectTimeouts.has(userId)) {
      clearTimeout(disconnectTimeouts.get(userId));
      disconnectTimeouts.delete(userId);
      console.log(`[Game] User ${userId} reconnected to ${roomId}`);
    }

    let game = activeGames.get(roomId);

    if (!game) {
      // 새로운 게임 세션 초기화
      game = {
        roomId,
        players: [], // [{ userId, socketId, color }]
        board: createEmptyBoard(),
        currentTurnIdx: 0,
        status: 'waiting',
        matchType: roomId.startsWith('admin_') ? 'admin_assigned' : 'random'
      };
      activeGames.set(roomId, game);
    }

    // 중복 추가 방지 및 플레이어 등록
    if (!game.players.find(p => p.userId === userId)) {
      if (game.players.length < 2) {
        const color = game.players.length === 0 ? 1 : 2; // 1: 흑(선공), 2: 백
        game.players.push({ userId, socketId: socket.id, color });
      }
    } else {
      // 재접속 시 소켓 ID 업데이트
      const player = game.players.find(p => p.userId === userId);
      player.socketId = socket.id;
    }

    // 두 명 모두 입장하면 게임 시작
    if (game.players.length === 2 && game.status === 'waiting') {
      game.status = 'playing';
      game.startedAt = new Date();
      
      io.to(roomId).emit('game:start', {
        board: game.board,
        players: game.players.map(p => ({ userId: p.userId, color: p.color })),
        currentTurn: game.players[game.currentTurnIdx].userId
      });
      console.log(`[Game] Started in ${roomId}`);
    } else if (game.status === 'playing') {
      // 재접속한 사용자에게 현재 상태 전송
      socket.emit('game:update', {
        board: game.board,
        currentTurn: game.players[game.currentTurnIdx].userId
      });
    }
  });

  // 2. 돌 놓기
  socket.on('game:move', async ({ roomId, x, y }) => {
    // 입력값 검증
    if (typeof x !== 'number' || typeof y !== 'number') return;

    const game = activeGames.get(roomId);
    if (!game || game.status !== 'playing') return;

    const currentPlayer = game.players[game.currentTurnIdx];
    if (currentPlayer.userId !== socket.userId) return; // 본인 차례 아님

    if (!isValidMove(game.board, x, y)) return;

    // 보드 업데이트
    game.board = placeStone(game.board, x, y, currentPlayer.color);

    // 승리 판정
    if (checkWin(game.board, x, y, currentPlayer.color)) {
      await endGame(io, roomId, currentPlayer.userId, 'win');
    } else if (detectDraw(game.board)) {
      await endGame(io, roomId, null, 'draw');
    } else {
      // 턴 교체
      game.currentTurnIdx = (game.currentTurnIdx + 1) % 2;
      io.to(roomId).emit('game:update', {
        board: game.board,
        nextTurn: game.players[game.currentTurnIdx].userId
      });
    }
  });

  // 3. 항복
  socket.on('game:surrender', async ({ roomId }) => {
    const game = activeGames.get(roomId);
    if (!game || game.status !== 'playing') return;

    const loserId = socket.userId;
    const winner = game.players.find(p => p.userId !== loserId);
    
    await endGame(io, roomId, winner?.userId, 'surrender');
  });

  // 4. 연결 끊김 처리 (30초 유예)
  socket.on('disconnect', () => {
    const userId = socket.userId;
    // 해당 유저가 참여 중인 활성 게임 찾기
    for (const [roomId, game] of activeGames.entries()) {
      const player = game.players.find(p => p.userId === userId);
      if (player && game.status === 'playing') {
        const timeout = setTimeout(async () => {
          const winner = game.players.find(p => p.userId !== userId);
          await endGame(io, roomId, winner?.userId, 'disconnect_timeout');
        }, 30000); // 30초
        
        disconnectTimeouts.set(userId, timeout);
        io.to(roomId).emit('game:opponent_disconnected', { userId });
        break;
      }
    }
  });
};

// ── 게임 종료 처리 (DB 저장 및 포인트 지급) ──────────────────
async function endGame(io, roomId, winnerId, reason) {
  const game = activeGames.get(roomId);
  if (!game) return;

  game.status = 'finished';
  const players = game.players;

  try {
    const results = await Promise.all(players.map(async (p) => {
      let result = 'draw';
      let points = 5;

      if (winnerId) {
        if (p.userId === winnerId) {
          result = 'win';
          points = 10;
        } else {
          result = 'lose';
          points = 2;
        }
      }

      // 포인트 적립 및 기록 생성
      const updatedUser = await prisma.user.update({
        where: { id: p.userId },
        data: {
          totalPoints: { increment: points },
          gameRecords: {
            create: {
              opponentId: players.find(other => other.userId !== p.userId)?.userId,
              gameType: 'omok',
              result: result,
              pointsEarned: points,
              matchType: game.matchType
            }
          }
        }
      });

      return { userId: p.userId, result, pointsEarned: points, totalPoints: updatedUser.totalPoints };
    }));

    io.to(roomId).emit('game:end', { winnerId, reason, results });
    console.log(`[Game] Ended in ${roomId}: Winner ${winnerId}`);
  } catch (error) {
    console.error('[End Game Error]', error);
  } finally {
    activeGames.delete(roomId);
  }
}
