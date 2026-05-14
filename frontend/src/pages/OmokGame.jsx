import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import socket from '../socket/socket';
import useAuthStore from '../store/authStore';
import OmokBoard from '../components/OmokBoard';

const OmokGame = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const location = useLocation();

  const [gameState, setGameState] = useState('waiting'); // waiting, playing, finished
  const [board, setBoard] = useState(null);
  const [myColor, setMyColor] = useState(null); // 1: 흑, 2: 백
  const [currentTurn, setCurrentTurn] = useState(null);
  const [opponent, setOpponent] = useState(location.state?.opponent || null);
  const [lastMove, setLastMove] = useState(null);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);

  useEffect(() => {
    // 소켓 연결 및 입장
    if (!socket.connected) {
      socket.auth.token = localStorage.getItem('token');
      socket.connect();
    }

    socket.emit('game:join', { roomId, userId: user.id });

    // 이벤트 리스너 등록
    socket.on('game:start', ({ board, players, currentTurn }) => {
      setBoard(board);
      setCurrentTurn(currentTurn);
      const me = players.find(p => p.userId === user.id);
      setMyColor(me.color);
      const opp = players.find(p => p.userId !== user.id);
      setOpponent(opp);
      setGameState('playing');
    });

    socket.on('game:update', ({ board, nextTurn, lastMove }) => {
      setBoard(board);
      setCurrentTurn(nextTurn);
      setLastMove(lastMove);
      setOpponentDisconnected(false);
    });

    socket.on('game:opponent_disconnected', () => {
      setOpponentDisconnected(true);
    });

    socket.on('game:end', (result) => {
      // 결과 페이지로 이동 (1초 뒤 이동하여 마지막 수 확인 가능하게 함)
      setTimeout(() => {
        navigate('/omok/result', { state: { result, roomId } });
      }, 1000);
    });

    return () => {
      socket.off('game:start');
      socket.off('game:update');
      socket.off('game:opponent_disconnected');
      socket.off('game:end');
    };
  }, [roomId, user.id, navigate]);

  const handleMove = (x, y) => {
    if (gameState !== 'playing' || currentTurn !== user.id) return;
    socket.emit('game:move', { roomId, x, y });
  };

  const handleSurrender = () => {
    if (window.confirm('정말 기권하시겠습니까?')) {
      socket.emit('game:surrender', { roomId });
    }
  };

  if (gameState === 'waiting') {
    return (
      <div style={styles.centerContainer}>
        <div style={styles.loader}></div>
        <p>상대방을 기다리고 있습니다...</p>
      </div>
    );
  }

  const isMyTurn = currentTurn === user.id;

  return (
    <div style={styles.container}>
      <div style={styles.gameInfo}>
        <div style={styles.playerInfo}>
          <div style={{...styles.colorIndicator, backgroundColor: myColor === 1 ? '#000' : '#fff'}} />
          <strong>나: {user.displayName}</strong>
          {isMyTurn && <span style={styles.turnBadge}>내 차례</span>}
        </div>
        
        <div style={styles.vs}>VS</div>

        <div style={styles.playerInfo}>
          <div style={{...styles.colorIndicator, backgroundColor: myColor === 1 ? '#fff' : '#000'}} />
          <strong>상대: {opponent?.displayName || '...'}</strong>
          {!isMyTurn && <span style={styles.turnBadgeOpponent}>상대 차례</span>}
        </div>
      </div>

      {opponentDisconnected && (
        <div style={styles.disconnectAlert}>
          ⚠️ 상대방의 연결이 끊겼습니다. 30초 내 재접속하지 않으면 승리합니다.
        </div>
      )}

      <OmokBoard 
        board={board} 
        onMove={handleMove} 
        myColor={myColor}
        isMyTurn={isMyTurn}
        lastMove={lastMove}
      />

      <div style={styles.footer}>
        <button onClick={handleSurrender} style={styles.surrenderBtn}>기권하기</button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '20px',
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
    fontFamily: 'sans-serif',
  },
  centerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    fontFamily: 'sans-serif',
  },
  gameInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '30px',
    marginBottom: '30px',
    padding: '15px 30px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  playerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  colorIndicator: {
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    border: '1px solid #ddd',
  },
  vs: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#dadce0',
  },
  turnBadge: {
    padding: '4px 8px',
    backgroundColor: '#1a73e8',
    color: 'white',
    borderRadius: '4px',
    fontSize: '12px',
    marginLeft: '5px',
  },
  turnBadgeOpponent: {
    padding: '4px 8px',
    backgroundColor: '#5f6368',
    color: 'white',
    borderRadius: '4px',
    fontSize: '12px',
    marginLeft: '5px',
  },
  disconnectAlert: {
    backgroundColor: '#fce8e6',
    color: '#d93025',
    padding: '10px 20px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
  },
  footer: {
    marginTop: '30px',
  },
  surrenderBtn: {
    padding: '10px 24px',
    backgroundColor: 'transparent',
    color: '#5f6368',
    border: '1px solid #dadce0',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  loader: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #1a73e8',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '15px',
  },
};

export default OmokGame;
