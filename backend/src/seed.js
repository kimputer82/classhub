import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

// Prisma v7에서는 .env 파일이 로드되어 있으면 기본적으로 DATABASE_URL을 사용합니다.
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 데이터 시딩 시작...');

  const users = [
    { username: 'admin1', password: 'admin1234', displayName: '관리교사', role: 'ADMIN' },
    { username: 'student1', password: 'student1234', displayName: '홍길동', role: 'STUDENT' },
    { username: 'student2', password: 'student2345', displayName: '김철수', role: 'STUDENT' },
  ];

  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    
    await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: {
        username: u.username,
        passwordHash,
        displayName: u.displayName,
        role: u.role,
      },
    });
    console.log(`✅ 계정 생성 완료: ${u.username} (${u.role})`);
  }

  console.log('✨ 시딩 완료!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
