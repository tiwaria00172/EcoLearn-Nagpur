import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const TeacherDashboard = () => {
  const { user, logout } = useAuth();
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [progress, setProgress] = useState([]);
  const [activeTab, setActiveTab] = useState('create');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  // Forms
  const [classroomForm, setClassroomForm] = useState({ name: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', pointsRewarded: 10, classroomId: '' });
  const [quizForm, setQuizForm] = useState({ title: '', description: '', pointsRewarded: 100, timeLimit: 300, classroomId: '' });
  const [questions, setQuestions] = useState([{ text: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, points: 10 }]);
  const [submitting, setSubmitting] = useState(false);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const fetchClassrooms = useCallback(async () => {
    try {
      const res = await api.get('/classrooms/my-classrooms');
      const cls = res.data.classrooms || [];
      setClassrooms(cls);
      if (cls.length > 0) {
        if (!taskForm.classroomId) setTaskForm((f) => ({ ...f, classroomId: cls[0].id }));
        if (!quizForm.classroomId) setQuizForm((f) => ({ ...f, classroomId: cls[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchClassrooms(); }, [fetchClassrooms]);

  const fetchProgress = async (classroomId) => {
    try {
      const res = await api.get(`/classrooms/${classroomId}/progress`);
      setProgress(res.data.progress || []);
      setSelectedClassroom(classrooms.find((c) => c.id === classroomId));
    } catch (err) {
      showToast('Failed to fetch progress.');
    }
  };

  const createClassroom = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/classrooms', classroomForm);
      showToast('🏫 Classroom created!');
      setClassroomForm({ name: '' });
      fetchClassrooms();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create classroom.');
    } finally {
      setSubmitting(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!taskForm.classroomId) return showToast('Please create a classroom first.');
    setSubmitting(true);
    try {
      await api.post('/tasks', { ...taskForm, classroomId: parseInt(taskForm.classroomId) });
      showToast('✅ Task created successfully!');
      setTaskForm((f) => ({ ...f, title: '', description: '', pointsRewarded: 10 }));
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  const createQuiz = async (e) => {
    e.preventDefault();
    if (!quizForm.classroomId) return showToast('Please select a classroom.');
    setSubmitting(true);
    try {
      await api.post('/quizzes', { 
        ...quizForm, 
        classroomId: parseInt(quizForm.classroomId),
        questions 
      });
      showToast('🎉 Quiz created successfully!');
      setQuizForm({ title: '', description: '', pointsRewarded: 100, timeLimit: 300, classroomId: quizForm.classroomId });
      setQuestions([{ text: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, points: 10 }]);
      setActiveTab('classroom');
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { key: 'create', label: '➕ Create Task', icon: '📝' },
    { key: 'quiz', label: '🧠 Create Quiz', icon: '🧠' },
    { key: 'classroom', label: '🏫 Classroom', icon: '🏫' },
    { key: 'progress', label: '📊 Progress', icon: '📊' },
  ];

  return (
    <div className="page-bg min-h-screen">
      {toast && (
        <div className="fixed top-5 right-5 z-50 glass-card border border-green-500/40 text-green-300 px-5 py-3 text-sm rounded-xl shadow-2xl fade-in-up">
          {toast}
        </div>
      )}

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <div className="sidebar hidden md:flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl">📚</div>
            <span className="font-bold text-white text-lg">EcoLearn</span>
          </div>

          <div className="glass-card p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{user?.name}</p>
                <span className="badge badge-blue">Teacher</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-3xl font-bold text-blue-400">{classrooms.length}</p>
              <p className="text-slate-400 text-xs mt-0.5">Classrooms</p>
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 transition-all
                  ${activeTab === tab.key
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
              >
                <span>{tab.icon}</span> {tab.label}
              </button>
            ))}
          </nav>

          <button onClick={logout} className="btn-outline w-full mt-4 text-sm">
            Sign Out
          </button>
        </div>

        {/* Main */}
        <div className="flex-1 p-6 md:p-8">
          {/* Mobile header */}
          <div className="md:hidden flex items-center justify-between mb-4">
            <h1 className="font-bold text-white text-xl">📚 Teacher Portal</h1>
            <button onClick={logout} className="btn-outline text-sm">Sign Out</button>
          </div>

          <div className="md:hidden flex gap-2 mb-6 overflow-x-auto pb-1">
            {tabs.map((tab) => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap
                  ${activeTab === tab.key ? 'bg-blue-500 text-white' : 'glass-card text-slate-400'}`}>
                {tab.icon} {tab.key.charAt(0).toUpperCase() + tab.key.slice(1)}
              </button>
            ))}
          </div>

          {/* CREATE TASK TAB */}
          {activeTab === 'create' && (
            <div className="fade-in-up max-w-xl">
              <h2 className="text-2xl font-bold text-white mb-6">Create Eco-Task</h2>

              <div className="glass-card p-6">
                <form onSubmit={createTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Task Title</label>
                    <input
                      type="text" className="eco-input"
                      placeholder="e.g. Plant a tree in your neighborhood"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                    <textarea
                      className="eco-input resize-none" rows={4}
                      placeholder="Describe the eco-task in detail..."
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Points Reward</label>
                      <input
                        type="number" min={1} max={1000} className="eco-input"
                        value={taskForm.pointsRewarded}
                        onChange={(e) => setTaskForm({ ...taskForm, pointsRewarded: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Assign to Classroom</label>
                      <select
                        className="eco-input"
                        value={taskForm.classroomId}
                        onChange={(e) => setTaskForm({ ...taskForm, classroomId: e.target.value })}
                        required
                      >
                        <option value="">Select classroom</option>
                        {classrooms.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn-eco w-full" disabled={submitting}>
                    {submitting ? '⏳ Creating...' : '🌱 Create Eco-Task'}
                  </button>
                </form>
              </div>

              {classrooms.length === 0 && (
                <div className="mt-4 glass-card p-4 border border-yellow-500/30">
                  <p className="text-yellow-400 text-sm">⚠️ No classrooms yet. Create one in the Classroom tab first.</p>
                </div>
              )}
            </div>
          )}

          {/* CREATE QUIZ TAB */}
          {activeTab === 'quiz' && (
            <div className="fade-in-up max-w-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">Create a Quiz</h2>
              <form onSubmit={createQuiz} className="space-y-6">
                
                {/* Quiz Details */}
                <div className="glass-card p-6">
                  <h3 className="text-white font-bold mb-4">Quiz Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Quiz Title</label>
                      <input type="text" className="eco-input" required value={quizForm.title} onChange={e => setQuizForm({...quizForm, title: e.target.value})} placeholder="e.g. Climate Change Basics" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
                      <textarea className="eco-input resize-none" rows={2} value={quizForm.description} onChange={e => setQuizForm({...quizForm, description: e.target.value})} placeholder="What is this quiz about?" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Total Points</label>
                        <input type="number" className="eco-input" required value={quizForm.pointsRewarded} onChange={e => setQuizForm({...quizForm, pointsRewarded: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Time Limit (sec)</label>
                        <input type="number" className="eco-input" required value={quizForm.timeLimit} onChange={e => setQuizForm({...quizForm, timeLimit: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Assign To</label>
                        <select className="eco-input" required value={quizForm.classroomId} onChange={e => setQuizForm({...quizForm, classroomId: e.target.value})}>
                          <option value="">Select...</option>
                          {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Questions Builder */}
                <div className="space-y-4">
                  <h3 className="text-white font-bold text-lg">Questions ({questions.length})</h3>
                  {questions.map((q, i) => (
                    <div key={i} className="glass-card p-6 border border-blue-500/20">
                      <div className="flex justify-between items-center mb-4">
                        <span className="badge badge-blue">Question {i + 1}</span>
                        {questions.length > 1 && (
                          <button type="button" onClick={() => setQuestions(qs => qs.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-300 text-sm font-bold">✕ Remove</button>
                        )}
                      </div>
                      <div className="space-y-4">
                        <input type="text" className="eco-input" required placeholder="Question text..." value={q.text} onChange={e => { const newQ = [...questions]; newQ[i].text = e.target.value; setQuestions(newQ); }} />
                        
                        <div className="mb-2 text-sm text-slate-400 font-medium pl-4">Mark the correct answer using the radio buttons below:</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 border-l-2 border-slate-700">
                          {['A', 'B', 'C', 'D'].map((opt, optIdx) => (
                            <div key={optIdx} className={`flex items-center gap-3 p-2 rounded-xl border transition-all ${q.correctOption === optIdx ? 'border-green-500/50 bg-green-500/10' : 'border-transparent hover:bg-white/5'}`}>
                              <div className="flex items-center justify-center flex-col gap-1 cursor-pointer" onClick={() => { const newQ = [...questions]; newQ[i].correctOption = optIdx; setQuestions(newQ); }}>
                                <input type="radio" name={`correct-${i}`} checked={q.correctOption === optIdx} onChange={() => { const newQ = [...questions]; newQ[i].correctOption = optIdx; setQuestions(newQ); }} className="w-5 h-5 text-green-500 cursor-pointer" />
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${q.correctOption === optIdx ? 'text-green-400' : 'text-slate-500'}`}>Correct</span>
                              </div>
                              <input type="text" className="eco-input py-2 text-sm flex-1" required placeholder={`Option ${opt}`} value={q[`option${opt}`]} onChange={e => { const newQ = [...questions]; newQ[i][`option${opt}`] = e.target.value; setQuestions(newQ); }} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <button type="button" onClick={() => setQuestions([...questions, { text: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 0, points: 10 }])} className="w-full py-3 rounded-xl border-2 border-dashed border-blue-500/30 text-blue-400 font-bold hover:bg-blue-500/10 transition-colors">
                    + Add Another Question
                  </button>
                </div>

                <div className="pt-4">
                  <button type="submit" className="btn-eco w-full py-3 text-lg" disabled={submitting}>
                    {submitting ? '⏳ Saving Quiz...' : '✅ Publish Quiz to Classroom'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* CLASSROOM TAB */}
          {activeTab === 'classroom' && (
            <div className="fade-in-up">
              <h2 className="text-2xl font-bold text-white mb-6">Manage Classrooms</h2>

              {/* Create Classroom */}
              <div className="glass-card p-6 max-w-md mb-6">
                <h3 className="text-white font-semibold mb-4">New Classroom</h3>
                <form onSubmit={createClassroom} className="flex gap-3">
                  <input
                    type="text" className="eco-input flex-1"
                    placeholder="Classroom name..."
                    value={classroomForm.name}
                    onChange={(e) => setClassroomForm({ name: e.target.value })}
                    required
                  />
                  <button type="submit" className="btn-eco whitespace-nowrap" disabled={submitting}>
                    {submitting ? '...' : '+ Create'}
                  </button>
                </form>
              </div>

              {/* Classrooms list */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {classrooms.map((cls) => (
                  <div key={cls.id} className="glass-card p-5 task-card">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-xl">🏫</div>
                      <div>
                        <h3 className="text-white font-semibold">{cls.name}</h3>
                        <p className="text-slate-400 text-xs">{cls.members?.length || 0} students · {cls.tasks?.length || 0} tasks</p>
                      </div>
                    </div>
                    <button
                      onClick={() => { setActiveTab('progress'); fetchProgress(cls.id); }}
                      className="btn-outline w-full text-sm"
                    >
                      📊 View Progress
                    </button>
                  </div>
                ))}
                {classrooms.length === 0 && !loading && (
                  <p className="text-slate-500 col-span-3 text-center py-8">No classrooms yet. Create one above!</p>
                )}
              </div>
            </div>
          )}

          {/* PROGRESS TAB */}
          {activeTab === 'progress' && (
            <div className="fade-in-up">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Student Progress {selectedClassroom ? `— ${selectedClassroom.name}` : ''}
                </h2>
              </div>

              {/* Classroom selector */}
              <div className="flex gap-2 mb-6 flex-wrap">
                {classrooms.map((cls) => (
                  <button
                    key={cls.id}
                    onClick={() => fetchProgress(cls.id)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                      ${selectedClassroom?.id === cls.id ? 'bg-blue-500 text-white' : 'glass-card text-slate-400 hover:text-white'}`}
                  >
                    {cls.name}
                  </button>
                ))}
              </div>

              {progress.length === 0 ? (
                <div className="glass-card p-12 text-center">
                  <p className="text-5xl mb-4">📊</p>
                  <p className="text-slate-400">Select a classroom to view student progress.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {progress.map((p) => {
                    const pct = p.totalTasks > 0 ? Math.round((p.completedCount / p.totalTasks) * 100) : 0;
                    return (
                      <div key={p.student.id} className="glass-card p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm">
                              {p.student.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-white font-medium">{p.student.name}</p>
                              <p className="text-slate-400 text-xs">{p.student.email}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-green-400 font-bold">{p.student.totalPoints} pts</p>
                            <p className="text-slate-400 text-xs">{p.completedCount}/{p.totalTasks} tasks</p>
                          </div>
                        </div>
                        {/* Progress bar */}
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-slate-500 text-xs mt-1">{pct}% complete</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
