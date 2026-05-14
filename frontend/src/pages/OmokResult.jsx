import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const OmokResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, checkAuth, setUser } = useAuthStore();
  const { result } = location.state || {};

  React.useEffect(() => {
    if (result && user) {
      const myResult = result.results.find(r => r.userId === user.id);
      if (myResult) {
        setUser({ totalPoints: myResult.totalPoints });
      }
    }
  }, [result, user, setUser]);

  if (!result) {
    return <div style={styles.container}>결과 정보를 찾을 수 없습니다.</div>;
  }

  const myResult = result.results.find(r => r.userId === user.id);
  const isWinner = myResult?.result === 'win';
  const isDraw = myResult?.result === 'draw';

  const handleGoHome = async () => {
    // 포인트 정보 갱신을 위해 내 정보 다시 불러오기
    await checkAuth();
    navigate('/dashboard');
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>
          {isWinner ? '🏆' : isDraw ? '🤝' : '💀'}
        </div>
        
        <h1 style={{
          ...styles.statusText,
          color: isWinner ? '#1a73e8' : isDraw ? '#5f6368' : '#d93025'
        }}>
          {isWinner ? '승리!' : isDraw ? '무승부' : '패배...'}
        </h1>

        <p style={styles.reason}>
          {result.reason === 'surrender' && (isWinner ? '상대방이 기권했습니다.' : '기권하셨습니다.')}
          {result.reason === 'disconnect_timeout' && (isWinner ? '상대방의 연결이 끊겨 승리했습니다.' : '연결 시간 초과로 패배했습니다.')}
        </p>

        <div style={styles.pointInfo}>
          <div style={styles.pointRow}>
            <span>획득 포인트</span>
            <span style={styles.earnedPoints}>+{myResult?.pointsEarned} P</span>
          </div>
          <div style={styles.divider} />
          <div style={styles.pointRow}>
            <span>현재 총 포인트</span>
            <span>{myResult?.totalPoints} P</span>
          </div>
        </div>

        <button onClick={handleGoHome} style={styles.homeBtn}>대시보드로 돌아가기</button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'sans-serif',
  },
  card: {
    backgroundColor: 'white',
    padding: '50px 40px',
    borderRadius: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    textAlign: 'center',
    width: '100%',
    maxWidth: '400px',
  },
  icon: {
    fontSize: '80px',
    marginBottom: '20px',
  },
  statusText: {
    fontSize: '36px',
    margin: '0 0 10px 0',
  },
  reason: {
    color: '#5f6368',
    marginBottom: '30px',
    fontSize: '14px',
  },
  pointInfo: {
    backgroundColor: '#f1f3f4',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '40px',
  },
  pointRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    color: '#3c4043',
  },
  earnedPoints: {
    fontWeight: 'bold',
    color: '#1a73e8',
  },
  divider: {
    height: '1px',
    backgroundColor: '#dadce0',
    margin: '15px 0',
  },
  homeBtn: {
    width: '100%',
    padding: '15px',
    backgroundColor: '#1a73e8',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};

export default OmokResult;
