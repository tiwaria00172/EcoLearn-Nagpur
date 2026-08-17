const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const teacher = await prisma.user.findFirst({ where: { role: 'TEACHER' } });
    if (!teacher) {
      console.log('No teacher found');
      return;
    }
    const classroom = await prisma.classroom.findFirst({ where: { teacherId: teacher.id } });
    if (!classroom) {
      console.log('No classroom found for teacher');
      return;
    }

    console.log('Found teacher:', teacher.id, 'Classroom:', classroom.id);
    
    // Attempt to create quiz
    const quiz = await prisma.quiz.create({
      data: {
        title: 'Test Quiz ' + Date.now(),
        description: 'Test description',
        pointsRewarded: 100,
        timeLimit: 300,
        createdById: teacher.id,
        classroomId: classroom.id,
        questions: {
          create: [
            {
              text: 'Q1',
              optionA: 'A',
              optionB: 'B',
              optionC: 'C',
              optionD: 'D',
              correctOption: 0,
              points: 10,
              order: 0
            }
          ]
        }
      }
    });
    console.log('SUCCESS:', quiz.id);
  } catch (err) {
    console.error('PRISMA ERROR:', err);
  } finally {
    await prisma.$disconnect();
  }
}
test();
