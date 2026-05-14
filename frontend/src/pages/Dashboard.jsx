import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const Dashboard = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // 매칭 알림 상태 (추후 Socket.IO 연동 시 활성화)
  const assignedMatch = null; 

  const games = [
    {
      id: 'omok',
      title: '온라인 오목',
      description: '친구와 실시간으로 오목 한 판!',
      icon: '⚪⚫',
      path: '/omok/lobby'
    }
  ];

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>ClassHub</h1>
        <button onClick={logout} style={styles.logoutBtn}>로그아웃</button>
      </header>

      <main style={styles.main}>
        <section style={styles.welcomeSection}>
          <h2 style={styles.welcomeText}>
            {user?.displayName}님, 환영합니다! 👋
          </h2>
          <div style={styles.pointCard}>
            <span style={styles.pointLabel}>통합 포인트</span>
            <span style={styles.pointValue}>{user?.totalPoints?.toLocaleString()} P</span>
          </div>
        </section>

        {assignedMatch && (
          <div style={styles.alertBanner}>
            <span>현재 지정된 매칭이 있습니다!</span>
            <button onClick={() => navigate('/omok/game')} style={styles.enterBtn}>지금 입장하기</button>
          </div>
        )}

        <section style={styles.gameSection}>
          <h3 style={styles.sectionTitle}>이용 가능한 활동</h3>
          <div style={styles.grid}>
            {games.map(game => (
              <div 
                key={game.id} 
                style={styles.card}
                onClick={() => navigate(game.path)}
              >
                <div style={styles.cardIcon}>{game.icon}</div>
                <h4 style={styles.cardTitle}>{game.title}</h4>
                <p style={styles.cardDesc}>{game.description}</p>
                <div style={styles.cardAction}>플레이하기 →</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
    height: '60px',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  logo: {
    fontSize: '24px',
    color: '#1a73e8',
    margin: 0,
  },
  logoutBtn: {
    padding: '8px 16px',
    border: '1px solid #dadce0',
    borderRadius: '4px',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  main: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  welcomeSection: {
    marginBottom: '40px',
  },
  welcomeText: {
    fontSize: '28px',
    color: '#202124',
    marginBottom: '24px',
    lineHeight: '1.3',
  },
  pointCard: {
    backgroundColor: '#1a73e8',
    color: 'white',
    padding: '40px 20px',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(26, 115, 232, 0.3)',
    textAlign: 'center',
  },
  pointLabel: {
    fontSize: '16px',
    opacity: 0.9,
    marginBottom: '12px',
    letterSpacing: '0.5px',
  },
  pointValue: {
    fontSize: '52px',
    fontWeight: 'bold',
    lineHeight: '1',
  },
  alertBanner: {
    backgroundColor: '#fef7e0',
    border: '1px solid #fbc02d',
    padding: '15px 20px',
    borderRadius: '8px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    color: '#b06000',
    fontWeight: 'bold',
  },
  enterBtn: {
    backgroundColor: '#fbc02d',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  gameSection: {
    marginTop: '20px',
  },
  sectionTitle: {
    fontSize: '20px',
    color: '#3c4043',
    marginBottom: '20px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    border: '1px solid #eee',
  },
  cardIcon: {
    fontSize: '40px',
    marginBottom: '16px',
  },
  cardTitle: {
    fontSize: '22px',
    margin: '0 0 12px 0',
    color: '#1a73e8',
    lineHeight: '1.2',
  },
  cardDesc: {
    color: '#5f6368',
    fontSize: '15px',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  cardAction: {
    color: '#1a73e8',
    fontWeight: 'bold',
    fontSize: '14px',
  }
};

export default Dashboard;
