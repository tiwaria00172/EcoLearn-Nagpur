import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const Leaderboard = ({ compact = false }) => {
  const [leaders, setLeaders] = useState([]);
  const medals = ['🥇', '🥈', '🥉'];

  useEffect(() => {
    api.get('/leaderboard').then((res) => {
      setLeaders(compact ? res.data.leaderboard.slice(0, 5) : res.data.leaderboard);
    }).catch(() => {});
  }, [compact]);

  return (
    <div className="space-y-2">
      {leaders.map((leader, i) => (
        <div
          key={leader.id}
          className={`flex items-center justify-between px-4 py-2.5 rounded-xl
            ${i === 0 ? 'lb-row-1' : i === 1 ? 'lb-row-2' : i === 2 ? 'lb-row-3' : 'glass-card'}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg w-6">{medals[i] || `#${i + 1}`}</span>
            <span className="text-sm font-medium text-slate-200">{leader.name}</span>
          </div>
          <span className="text-green-400 font-bold text-sm">{leader.totalPoints} pts</span>
        </div>
      ))}
      {leaders.length === 0 && (
        <p className="text-slate-500 text-sm text-center py-4">No data yet.</p>
      )}
    </div>
  );
};

const StudentDashboard = () => {
  const { user, logout, updatePoints } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [availableClassrooms, setAvailableClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [activeTab, setActiveTab] = useState('tasks');
  const [completingId, setCompletingId] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      const [tasksRes, quizzesRes, classroomsRes, availableRes] = await Promise.all([
        api.get('/tasks/my-tasks'),
        api.get('/quizzes/assigned').catch(() => ({ data: { quizzes: [] } })),
        api.get('/classrooms/my-classrooms').catch(() => ({ data: { classrooms: [] } })),
        api.get('/classrooms/available'),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setQuizzes(quizzesRes.data.quizzes || []);
      setClassrooms(classroomsRes.data.classrooms || []);
      setAvailableClassrooms(availableRes.data.classrooms || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const completeTask = async (taskId) => {
    setCompletingId(taskId);
    try {
      const res = await api.post(`/tasks/${taskId}/complete`);
      updatePoints(res.data.totalPoints);
      showToast(`🌱 ${res.data.message}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to complete task.');
    } finally {
      setCompletingId(null);
    }
  };

  const enrollInClassroom = async (classroomId) => {
    try {
      await api.post(`/classrooms/${classroomId}/enroll`);
      showToast('✅ Enrolled successfully!');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to enroll.');
    }
  };

  return (
    <div className="page-bg min-h-screen">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 glass-card border border-green-500/40 text-green-300 px-5 py-3 text-sm rounded-xl shadow-2xl fade-in-up">
          {toast}
        </div>
      )}

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <div className="sidebar hidden md:flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-xl">
              🌱
            </div>
            <span className="font-bold text-white text-lg">EcoLearn</span>
          </div>

          {/* User info */}
          <div className="glass-card p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{user?.name}</p>
                <span className="badge badge-green">Student</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-3xl font-bold text-green-400">{user?.totalPoints}</p>
              <p className="text-slate-400 text-xs mt-0.5">Total Points</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="space-y-1 flex-1">
            {['tasks', 'quizzes', 'classrooms', 'leaderboard'].map((tab) => {
              const icons = { tasks: '📋', quizzes: '🧠', classrooms: '🏫', leaderboard: '🏆' };
              const labels = { tasks: 'My Tasks', quizzes: 'Quizzes', classrooms: 'Classrooms', leaderboard: 'Leaderboard' };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all
                    ${activeTab === tab
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <span>{icons[tab]}</span> {labels[tab]}
                </button>
              );
            })}
            {/* Games button */}
            <button
              onClick={() => navigate('/games')}
              className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all
                bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-400 border border-purple-500/30
                hover:from-purple-500/30 hover:to-indigo-500/30"
            >
              <span>🎮</span> Play Eco Games
            </button>
          </nav>

          <button onClick={logout} className="btn-outline w-full mt-4 text-sm">
            Sign Out
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6 md:p-8">
          {/* Mobile header */}
          <div className="md:hidden flex items-center justify-between mb-6">
            <h1 className="font-bold text-white text-xl">🌱 EcoLearn</h1>
            <button onClick={logout} className="btn-outline text-sm">Sign Out</button>
          </div>

          {/* Mobile tab bar */}
          <div className="md:hidden flex gap-2 mb-6 overflow-x-auto pb-1">
            {['tasks', 'quizzes', 'classrooms', 'leaderboard'].map((tab) => {
              const icons = { tasks: '📋', quizzes: '🧠', classrooms: '🏫', leaderboard: '🏆' };
              return (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all
                    ${activeTab === tab ? 'bg-green-500 text-white' : 'glass-card text-slate-400'}`}>
                  {icons[tab]} {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              );
            })}
            <button onClick={() => navigate('/games')}
              className="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap bg-gradient-to-r from-purple-500 to-indigo-600 text-white">
              🎮 Games
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-green-400 text-lg">🌿 Loading...</div>
            </div>
          ) : (
            <>
              {/* TASKS TAB */}
              {activeTab === 'tasks' && (
                <div className="fade-in-up">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white">Pending Tasks</h2>
                      <p className="text-slate-400 text-sm mt-0.5">Complete tasks to earn points 🌱</p>
                    </div>
                    <span className="badge badge-green">{tasks.length} pending</span>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                      <p className="text-5xl mb-4">🎉</p>
                      <p className="text-white font-semibold">All tasks completed!</p>
                      <p className="text-slate-400 text-sm mt-1">Check back later for new eco-challenges.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {tasks.map((task) => (
                        <div key={task.id} className="glass-card p-5 task-card">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-2xl">🌿</span>
                            <span className="badge badge-gold">+{task.pointsRewarded} pts</span>
                          </div>
                          <h3 className="text-white font-semibold mb-2">{task.title}</h3>
                          <p className="text-slate-400 text-sm mb-3 line-clamp-2">{task.description}</p>
                          <p className="text-slate-500 text-xs mb-4">
                            📚 {task.classroom?.name} · by {task.createdBy?.name}
                          </p>
                          <button
                            onClick={() => completeTask(task.id)}
                            disabled={completingId === task.id}
                            className="btn-eco w-full text-sm"
                          >
                            {completingId === task.id ? '⏳ Submitting...' : '✅ Complete Task'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* QUIZZES TAB */}
              {activeTab === 'quizzes' && (
                <div className="fade-in-up">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white">Assigned Quizzes</h2>
                      <p className="text-slate-400 text-sm mt-0.5">Test your eco-knowledge 🧠</p>
                    </div>
                    <span className="badge badge-blue">{quizzes.length} pending</span>
                  </div>

                  {quizzes.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                      <p className="text-5xl mb-4">🏆</p>
                      <p className="text-white font-semibold">All caught up!</p>
                      <p className="text-slate-400 text-sm mt-1">No quizzes assigned right now.</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {quizzes.map((quiz) => (
                        <div key={quiz.id} className="glass-card p-5 border border-blue-500/20 hover:border-blue-500/40 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-2xl">🧠</span>
                            <span className="badge badge-gold">+{quiz.pointsRewarded} pts max</span>
                          </div>
                          <h3 className="text-white font-semibold mb-2">{quiz.title}</h3>
                          <p className="text-slate-400 text-sm mb-3">
                            ⏱️ {Math.floor(quiz.timeLimit / 60)} min {quiz.timeLimit % 60} sec<br/>
                            📝 {quiz.questions?.length} Questions
                          </p>
                          <p className="text-slate-500 text-xs mb-4">
                            📚 {quiz.classroom?.name} · by {quiz.createdBy?.name}
                          </p>
                          <button
                            onClick={() => navigate(`/quiz/${quiz.id}`)}
                            className="w-full py-2.5 rounded-xl font-bold text-white bg-blue-500 hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
                          >
                            🚀 Take Quiz
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CLASSROOMS TAB */}
              {activeTab === 'classrooms' && (
                <div className="fade-in-up">
                  <h2 className="text-2xl font-bold text-white mb-6">Join a Classroom</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {availableClassrooms.map((cls) => (
                      <div key={cls.id} className="glass-card p-5 task-card">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center text-xl">🏫</div>
                          <div>
                            <h3 className="text-white font-semibold">{cls.name}</h3>
                            <p className="text-slate-400 text-xs">Teacher: {cls.teacher?.name}</p>
                          </div>
                        </div>
                        <button onClick={() => enrollInClassroom(cls.id)} className="btn-eco w-full text-sm">
                          Join Classroom
                        </button>
                      </div>
                    ))}
                    {availableClassrooms.length === 0 && (
                      <p className="text-slate-500 col-span-2 text-center py-8">No classrooms available yet.</p>
                    )}
                  </div>
                </div>
              )}

              {/* LEADERBOARD TAB */}
              {activeTab === 'leaderboard' && (
                <div className="fade-in-up max-w-lg">
                  <div className="flex items-center gap-3 mb-6">
                    <h2 className="text-2xl font-bold text-white">🏆 Leaderboard</h2>
                    <span className="badge badge-gold">Top 10</span>
                  </div>
                  <div className="glass-card p-6">
                    <Leaderboard />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
