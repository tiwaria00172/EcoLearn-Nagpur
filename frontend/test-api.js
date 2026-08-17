const axios = require('./node_modules/axios');

async function testApi() {
  try {
    const ts = Date.now();
    const email = `testteacher${ts}@eco.com`;
    console.log('Registering', email);

    // 1. Register teacher
    const regRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test Teacher',
      email,
      password: 'password123',
      role: 'TEACHER'
    });
    const token = regRes.data.token;
    console.log('Registered, token:', token.substring(0, 10) + '...');

    // 2. Create classroom
    const clsRes = await axios.post('http://localhost:5000/api/classrooms', {
      name: 'Test Classroom'
    }, { headers: { Authorization: `Bearer ${token}` } });
    const classroomId = clsRes.data.classroom.id;
    console.log('Classroom created:', classroomId);

    // 3. Create quiz
    try {
      const quizRes = await axios.post('http://localhost:5000/api/quizzes', {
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
      }, { headers: { Authorization: `Bearer ${token}` } });
      console.log('QUIZ CREATED:', quizRes.data);
    } catch (qErr) {
      console.log('QUIZ CREATE ERROR (data):', qErr.response?.data);
      console.log('QUIZ CREATE ERROR (status):', qErr.response?.status);
    }
  } catch (err) {
    console.error('SCRIPT ERROR:', err.response?.data || err.message);
  }
}
testApi();
