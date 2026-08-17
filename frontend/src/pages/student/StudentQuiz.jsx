import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const StudentQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { updatePoints, user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: selectedOption (0-3) }
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  
  const timerRef = useRef(null);

  useEffect(() => {
    api.get(`/quizzes/${quizId}`)
      .then((res) => {
        setQuiz(res.data.quiz);
        setTimeLeft(res.data.quiz.timeLimit);
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Failed to load quiz');
      })
      .finally(() => setLoading(false));
  }, [quizId]);

  useEffect(() => {
    if (quiz && !submitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            submitQuiz();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [quiz, submitted]);

  const handleSelect = (qId, optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const submitQuiz = async () => {
    if (submitted) return;
    clearInterval(timerRef.current);
    try {
      const res = await api.post(`/quizzes/${quizId}/submit`, { answers });
      setResults(res.data);
      setSubmitted(true);
      if (res.data.totalPoints !== undefined) {
        updatePoints(res.data.totalPoints);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit quiz');
    }
  };

  if (loading) return <div className="min-h-screen text-white flex items-center justify-center page-bg">Loading quiz...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center page-bg text-red-400 p-6 text-center">{error}</div>;
  if (!quiz || quiz.questions.length === 0) return <div className="min-h-screen flex items-center justify-center page-bg text-slate-400">Quiz has no questions.</div>;

  const currentQ = quiz.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const isLast = currentIdx === quiz.questions.length - 1;
  const mins = Math.floor(timeLeft / 60);
  const secs = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="min-h-screen page-bg p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-3xl">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-8 glass-card p-4">
          <div>
            <h1 className="text-xl font-bold text-white">{quiz.title}</h1>
            <p className="text-slate-400 text-sm">By {quiz.createdBy.name} · {quiz.classroom.name}</p>
          </div>
          {!submitted && (
            <div className={`px-4 py-2 rounded-xl font-bold font-mono text-lg ${timeLeft < 30 ? 'bg-red-500/20 text-red-500 animate-pulse border border-red-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
              ⏱️ {mins}:{secs}
            </div>
          )}
        </div>

        {/* Results Screen */}
        {submitted && results ? (
          <div className="glass-card p-8 text-center fade-in-up">
            <h2 className="text-3xl font-bold text-white mb-2">Quiz Complete!</h2>
            <div className="text-6xl mb-6">{results.score === results.totalPossible ? '🏆' : results.score >= results.totalPossible / 2 ? '⭐' : '📚'}</div>
            
            <div className="flex gap-4 justify-center mb-8">
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 w-32">
                <p className="text-slate-400 text-sm">Score</p>
                <p className="text-2xl font-bold text-blue-400">{results.score} <span className="text-sm text-slate-500">/ {results.totalPossible}</span></p>
              </div>
              <div className="bg-green-500/10 p-4 rounded-xl border border-green-500/30 w-32">
                <p className="text-slate-400 text-sm">Points Earned</p>
                <p className="text-2xl font-bold text-green-400">+{results.pointsEarned}</p>
              </div>
            </div>

            <div className="text-left space-y-4 mb-8">
              <h3 className="font-bold text-white text-lg border-b border-slate-700 pb-2">Review Answers</h3>
              {quiz.questions.map((q, i) => {
                const res = results.results.find(r => r.questionId === q.id);
                return (
                  <div key={q.id} className={`p-4 rounded-xl border ${res.correct ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
                    <div className="flex gap-3 mb-2">
                      <span className="text-xl">{res.correct ? '✅' : '❌'}</span>
                      <p className="text-white">{q.text}</p>
                    </div>
                    {!res.correct && (
                      <p className="text-sm text-slate-400 ml-9">
                        Right answer was: <span className="font-semibold text-green-400">Option {['A','B','C','D'][res.correctOption]}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <button onClick={() => navigate('/student')} className="btn-eco px-8 py-3 text-lg">
              ← Back to Dashboard
            </button>
          </div>
        ) : (
          /* Active Quiz Screen */
          <div className="fade-in-up">
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-blue-400 font-medium">Question {currentIdx + 1} of {quiz.questions.length}</span>
                <span className="text-slate-400">{answeredCount} answered</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${((currentIdx + 1) / quiz.questions.length) * 100}%` }} />
              </div>
            </div>

            {/* Question Card */}
            <div className="glass-card p-6 md:p-8 mb-6 border border-blue-500/20">
              <div className="inline-block px-3 py-1 bg-blue-500/10 text-blue-400 text-xs font-bold rounded-full mb-4">
                {currentQ.points} Points
              </div>
              <h2 className="text-xl md:text-2xl font-medium text-white mb-8">{currentQ.text}</h2>

              <div className="space-y-3">
                {['A', 'B', 'C', 'D'].map((opt, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(currentQ.id, optIdx)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 group
                        ${isSelected 
                          ? 'border-blue-500 bg-blue-500/10 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                          : 'border-slate-700/50 bg-slate-800/50 text-slate-300 hover:border-blue-500/50 hover:bg-slate-800'
                        }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors
                        ${isSelected ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400 group-hover:bg-blue-500/20 group-hover:text-blue-400'}`}>
                        {opt}
                      </div>
                      <span className="flex-1 text-lg">{currentQ[`option${opt}`]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <button 
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="px-6 py-3 rounded-xl font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                ← Previous
              </button>
              
              {!isLast ? (
                <button 
                  onClick={() => setCurrentIdx(prev => Math.min(quiz.questions.length - 1, prev + 1))}
                  className="px-6 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20"
                >
                  Next Question →
                </button>
              ) : (
                <button 
                  onClick={submitQuiz}
                  disabled={answeredCount < quiz.questions.length}
                  className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 transition-all shadow-lg shadow-green-500/20 disabled:opacity-50 disabled:grayscale cursor-pointer"
                >
                  {answeredCount < quiz.questions.length ? 'Answer all to submit' : '✅ Submit Quiz'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentQuiz;
