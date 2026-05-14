export const BOARD_SIZE = 15;

// 빈 보드 생성 (0: 빈칸, 1: 흑, 2: 백)
export const createEmptyBoard = () => {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
};

// 유효한 수인지 확인
export const isValidMove = (board, x, y) => {
  return (
    x >= 0 && x < BOARD_SIZE &&
    y >= 0 && y < BOARD_SIZE &&
    board[y][x] === 0
  );
};

// 돌 놓기 (불변성 유지)
export const placeStone = (board, x, y, player) => {
  const newBoard = board.map(row => [...row]);
  newBoard[y][x] = player;
  return newBoard;
};

// 승리 판정 (5목 확인)
export const checkWin = (board, x, y, player) => {
  const directions = [
    [1, 0],  // 가로
    [0, 1],  // 세로
    [1, 1],  // 대각선 (우하향)
    [1, -1]  // 대각선 (우상향)
  ];

  for (const [dx, dy] of directions) {
    let count = 1;

    // 한 방향으로 탐색
    for (let i = 1; i < 5; i++) {
      const nx = x + dx * i;
      const ny = y + dy * i;
      if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[ny][nx] === player) {
        count++;
      } else {
        break;
      }
    }

    // 반대 방향으로 탐색
    for (let i = 1; i < 5; i++) {
      const nx = x - dx * i;
      const ny = y - dy * i;
      if (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[ny][nx] === player) {
        count++;
      } else {
        break;
      }
    }

    if (count >= 5) return true;
  }

  return false;
};

// 무승부 확인 (보드가 꽉 찼는지)
export const detectDraw = (board) => {
  return board.every(row => row.every(cell => cell !== 0));
};
