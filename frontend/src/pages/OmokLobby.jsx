import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../socket/socket';
import useAuthStore from '../store/authStore';

const OmokLobby = () => {
  const [isMatching, setIsMatching] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    // 소켓 연결
    socket.auth.token = localStorage.getItem('token');
    socket.connect();

    // 매칭 성공 이벤트 리스너
    socket.on('match:found', ({ roomId, opponent }) => {
      console.log('Match found!', roomId, opponent);
      navigate(`/omok/game/${roomId}`, { state: { opponent } });
    });

    socket.on('match:assigned', ({ roomId, opponent }) => {
      console.log('Admin assigned match!', roomId, opponent);
      alert(`교사 지정 매칭이 성사되었습니다! 상대: ${opponent.displayName}`);
      navigate(`/omok/game/${roomId}`, { state: { opponent } });
    });

    socket.on('match:error', ({ message }) => {
      alert(message);
      setIsMatching(false);
    });

    return () => {
      socket.off('match:found');
      socket.off('match:assigned');
      socket.off('match:error');
    };
  }, [navigate]);

  const startRandomMatch = () => {
    setIsMatching(true);
    socket.emit('match:random', { userId: user.id });
  };

  const cancelMatch = () => {
    setIsMatching(false);
    socket.emit('match:cancel', { userId: user.id });
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <button onClick={() => navigate('/dashboard')} style={styles.backBtn}>← 돌아가기</button>
        <h1 style={styles.title}>오목 게임 로비</h1>
      </header>

      <main style={styles.main}>
        <div style={styles.lobbyCard}>
          <div style={styles.icon}>⚪⚫</div>
          <h2>{isMatching ? '상대방을 찾는 중...' : '매칭을 시작하세요'}</h2>
          
          {!isMatching ? (
            <button onClick={startRandomMatch} style={styles.matchBtn}>랜덤 매칭 시작</button>
          ) : (
            <div style={styles.waitingBox}>
              <div style={styles.spinner}></div>
              <p>평균 대기 시간: 10초 이내</p>
              <button onClick={cancelMatch} style={styles.cancelBtn}>대기 취소</button>
            </div>
          )}
        </div>

        <section style={styles.infoSection}>
          <h3>오목 규칙</h3>
          <ul>
            <li>15x15 표준 보드를 사용합니다.</li>
            <li>먼저 5목을 완성하면 승리합니다.</li>
            <li>승리: +10P / 패배: +2P / 무승부: +5P</li>
          </ul>
        </section>
      </main>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f2f5', fontFamily: 'sans-serif' },
  header: { display: 'flex', alignItems: 'center', padding: '0 20px', height: '60px', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  backBtn: { background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', fontSize: '16px' },
  title: { flex: 1, textAlign: 'center', fontSize: '20px', margin: 0, marginRight: '80px' },
  main: { maxWidth: '600px', margin: '40px auto', padding: '0 20px' },
  lobbyCard: { backgroundColor: 'white', padding: '40px', borderRadius: '16px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  icon: { fontSize: '60px', marginBottom: '20px' },
  matchBtn: { backgroundColor: '#1a73e8', color: 'white', border: 'none', padding: '15px 40px', borderRadius: '30px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', transition: 'transform 0.2s' },
  waitingBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' },
  cancelBtn: { backgroundColor: '#fce8e6', color: '#d93025', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' },
  spinner: { width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid #1a73e8', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  infoSection: { marginTop: '30px', color: '#5f6368', fontSize: '14px', lineHeight: '1.6' }
};

// CSS Animation (실제 프로젝트에서는 전역 CSS에 넣거나 styled-components 사용 권장)
const styleTag = document.createElement('style');
styleTag.innerHTML = `
  @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
`;
document.head.appendChild(styleTag);

export default OmokLobby;
