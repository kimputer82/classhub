import React from 'react';

const OmokBoard = ({ board, onMove, myColor, isMyTurn, lastMove }) => {
  const size = 15;

  return (
    <div style={styles.boardWrapper}>
      <div style={styles.grid}>
        {board.map((row, y) =>
          row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              style={styles.cell}
              onClick={() => isMyTurn && cell === 0 && onMove(x, y)}
            >
              {/* 격자선 표시 */}
              <div style={styles.lineH} />
              <div style={styles.lineV} />
              
              {/* 돌 표시 */}
              {cell !== 0 && (
                <div style={{
                  ...styles.stone,
                  backgroundColor: cell === 1 ? '#000' : '#fff',
                  boxShadow: cell === 1 ? 'none' : '0 2px 4px rgba(0,0,0,0.2)',
                  border: cell === 2 ? '1px solid #ddd' : 'none',
                }}>
                  {/* 마지막 수 강조 */}
                  {lastMove?.x === x && lastMove?.y === y && (
                    <div style={{
                      ...styles.lastMoveMarker,
                      backgroundColor: cell === 1 ? '#fff' : '#000'
                    }} />
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  boardWrapper: {
    backgroundColor: '#dcb35c',
    padding: '10px',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    display: 'inline-block',
    // 모바일 대응: 화면 크기에 맞춰 축소
    transformOrigin: 'top center',
    maxWidth: '100%',
    overflow: 'auto',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(15, minmax(20px, 30px))',
    gridTemplateRows: 'repeat(15, minmax(20px, 30px))',
    backgroundColor: '#dcb35c',
  },
  cell: {
    position: 'relative',
    aspectRatio: '1 / 1',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lineH: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: '1px',
    backgroundColor: '#444',
    zIndex: 1,
  },
  lineV: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: '1px',
    backgroundColor: '#444',
    zIndex: 1,
  },
  stone: {
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    zIndex: 2,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lastMoveMarker: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
  },
};

export default OmokBoard;
