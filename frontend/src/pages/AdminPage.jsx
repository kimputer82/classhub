import React, { useState, useEffect } from 'react';
import * as adminApi from '../api/admin';
import useAuthStore from '../store/authStore';

const AdminPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newStudent, setNewStudent] = useState({ username: '', password: '', displayName: '' });
  const [selectedUsers, setSelectedUsers] = useState([]); // 매칭용 선택 목록
  const { logout } = useAuthStore();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await adminApi.getStudents();
      setStudents(response.data.users);
    } catch (error) {
      alert('학생 목록을 가져오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createStudent(newStudent);
      alert('학생 계정이 생성되었습니다.');
      setNewStudent({ username: '', password: '', displayName: '' });
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.error?.message || '생성 실패');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      await adminApi.deleteStudent(id);
      fetchStudents();
    } catch (error) {
      alert('삭제 실패');
    }
  };

  const handleAdjustPoints = async (id, delta) => {
    try {
      await adminApi.adjustPoints(id, delta);
      fetchStudents();
    } catch (error) {
      alert('포인트 조정 실패');
    }
  };

  const handleResetPassword = async (id) => {
    const newPassword = window.prompt('새로운 비밀번호를 입력하세요:');
    if (!newPassword) return;
    try {
      await adminApi.resetPassword(id, newPassword);
      alert('비밀번호가 초기화되었습니다.');
    } catch (error) {
      alert('비밀번호 초기화 실패');
    }
  };

  const handleToggleSelect = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      if (selectedUsers.length >= 2) {
        alert('최대 2명까지만 선택 가능합니다.');
        return;
      }
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreateMatch = async () => {
    if (selectedUsers.length !== 2) {
      alert('매칭할 학생 2명을 선택해주세요.');
      return;
    }
    try {
      await adminApi.createMatch(selectedUsers[0], selectedUsers[1]);
      alert('매칭이 성공적으로 생성되었습니다!');
      setSelectedUsers([]);
    } catch (error) {
      alert(error.response?.data?.error?.message || '매칭 생성 실패 (학생들이 온라인 상태인지 확인하세요)');
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>ClassHub Admin</h1>
        <button onClick={logout} style={styles.logoutBtn}>로그아웃</button>
      </header>

      <main style={styles.main}>
        {/* 학생 추가 폼 */}
        <section style={styles.section}>
          <h3>신규 학생 추가</h3>
          <form onSubmit={handleCreateStudent} style={styles.form}>
            <input
              style={styles.input}
              placeholder="아이디 (학번)"
              value={newStudent.username}
              onChange={e => setNewStudent({...newStudent, username: e.target.value})}
              required
            />
            <input
              style={styles.input}
              placeholder="이름"
              value={newStudent.displayName}
              onChange={e => setNewStudent({...newStudent, displayName: e.target.value})}
              required
            />
            <input
              style={styles.input}
              type="password"
              placeholder="초기 비밀번호"
              value={newStudent.password}
              onChange={e => setNewStudent({...newStudent, password: e.target.value})}
              required
            />
            <button type="submit" style={styles.createBtn}>계정 생성</button>
          </form>
        </section>

        {/* 매칭 지정 UI */}
        <section style={{...styles.section, backgroundColor: '#e8f0fe'}}>
          <h3>📍 오목 매칭 지정</h3>
          <p style={{color: '#666', fontSize: '14px'}}>학생 목록에서 2명을 선택한 후 버튼을 누르세요.</p>
          <div style={{display: 'flex', alignItems: 'center', gap: '20px', marginTop: '10px'}}>
            <div style={{fontWeight: 'bold', color: '#1a73e8'}}>
              선택된 학생: {selectedUsers.length} / 2 명
            </div>
            <button 
              onClick={handleCreateMatch} 
              disabled={selectedUsers.length !== 2}
              style={{...styles.createBtn, backgroundColor: selectedUsers.length === 2 ? '#1a73e8' : '#ccc'}}
            >
              지정 매칭 생성
            </button>
          </div>
        </section>

        {/* 학생 목록 테이블 */}
        <section style={styles.section}>
          <h3>학생 목록 ({students.length}명)</h3>
          {loading ? <p>로딩 중...</p> : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.thRow}>
                  <th style={styles.th}>아이디</th>
                  <th style={styles.th}>이름</th>
                  <th style={styles.th}>포인트</th>
                  <th style={styles.th}>관리</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id} style={{...styles.tr, backgroundColor: selectedUsers.includes(student.id) ? '#e8f0fe' : 'transparent'}}>
                    <td style={styles.td}>
                      <input 
                        type="checkbox" 
                        checked={selectedUsers.includes(student.id)} 
                        onChange={() => handleToggleSelect(student.id)}
                        style={{marginRight: '10px'}}
                      />
                      {student.username}
                    </td>
                    <td style={styles.td}>{student.displayName}</td>
                    <td style={styles.td}>
                      <strong>{student.totalPoints} P</strong>
                      <div style={styles.pointActions}>
                        <button onClick={() => handleAdjustPoints(student.id, 1)} style={styles.tinyBtn}>+1</button>
                        <button onClick={() => handleAdjustPoints(student.id, -1)} style={styles.tinyBtn}>-1</button>
                        <button onClick={() => handleAdjustPoints(student.id, 10)} style={styles.tinyBtn}>+10</button>
                        <button onClick={() => handleAdjustPoints(student.id, -10)} style={styles.tinyBtn}>-10</button>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => handleResetPassword(student.id)} style={styles.actionBtn}>비번 초기화</button>
                      <button onClick={() => handleDelete(student.id)} style={{...styles.actionBtn, color: '#d93025'}}>삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f8f9fa', fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px', height: '60px', backgroundColor: '#3c4043', color: 'white' },
  logo: { fontSize: '20px', margin: 0 },
  logoutBtn: { padding: '6px 12px', border: '1px solid #5f6368', borderRadius: '4px', backgroundColor: 'transparent', color: 'white', cursor: 'pointer' },
  main: { maxWidth: '1200px', margin: '0 auto', padding: '30px 20px' },
  section: { backgroundColor: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '30px' },
  form: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  input: { padding: '10px', borderRadius: '4px', border: '1px solid #dadce0', flex: 1, minWidth: '150px' },
  createBtn: { padding: '10px 20px', backgroundColor: '#1a73e8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  thRow: { backgroundColor: '#f1f3f4', textAlign: 'left' },
  th: { padding: '12px', fontSize: '14px', color: '#5f6368', borderBottom: '2px solid #dadce0' },
  tr: { borderBottom: '1px solid #eee' },
  td: { 
    padding: '16px 12px', 
    fontSize: '15px', 
    lineHeight: '1.5',
    verticalAlign: 'middle'
  },
  pointActions: { 
    display: 'flex', 
    gap: '6px', 
    marginTop: '8px' 
  },
  tinyBtn: { 
    padding: '4px 8px', 
    fontSize: '12px', 
    cursor: 'pointer',
    border: '1px solid #dadce0',
    borderRadius: '4px',
    backgroundColor: '#fff'
  },
  actionBtn: { padding: '6px 10px', fontSize: '13px', marginRight: '5px', cursor: 'pointer', backgroundColor: 'transparent', border: '1px solid #dadce0', borderRadius: '4px' }
};

export default AdminPage;
