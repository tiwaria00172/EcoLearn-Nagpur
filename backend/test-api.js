async function testApi() {
  try {
    const ts = Date.now();
    const email = `testteacher${ts}@eco.com`;
    console.log('Registering', email);

    // 1. Register teacher
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Teacher',
        email,
        password: 'password123',
        role: 'TEACHER'
      })
    });
    const regData = await regRes.json();
    const token = regData.token;
    console.log('Registered, token:', token.substring(0, 10) + '...');

    // 2. Create classroom
    const clsRes = await fetch('http://localhost:5000/api/classrooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: 'Test Classroom' })
    });
    const clsData = await clsRes.json();
    const classroomId = clsData.classroom.id;
    console.log('Classroom created:', classroomId);

    // 3. Create quiz
    const quizRes = await fetch('http://localhost:5000/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Api Test Quiz',
        description: '',
        pointsRewarded: 100,
        timeLimit: 300,
        classroomId: classroomId,
        questions: [{
          text: 'Q1',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctOption: 0,
          points: 10
        }]
      })
    });
    
    if (!quizRes.ok) {
      const errorData = await quizRes.json();
      console.log('QUIZ CREATE ERROR:', quizRes.status, errorData);
    } else {
      const quizData = await quizRes.json();
      console.log('QUIZ CREATED:', quizData);
    }

  } catch (err) {
    console.error('SCRIPT ERROR:', err);
  }
}
testApi();
