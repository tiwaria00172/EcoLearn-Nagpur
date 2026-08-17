import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const QUESTIONS = [
  {
    q: 'What percentage of Earth\'s water is fresh water?',
    options: ['3%', '12%', '25%', '50%'],
    answer: 0,
    fact: 'Only 3% of Earth\'s water is fresh — and most of that is locked in glaciers!',
    emoji: '💧',
  },
  {
    q: 'Which gas is the BIGGEST contributor to climate change?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
    answer: 1,
    fact: 'CO₂ from burning fossil fuels is the primary driver of global warming.',
    emoji: '🌫️',
  },
  {
    q: 'How long does a plastic bottle take to decompose?',
    options: ['10 years', '50 years', '450 years', '2 years'],
    answer: 2,
    fact: 'Plastic bottles take about 450 years to decompose — always recycle!',
    emoji: '🍶',
  },
  {
    q: 'Which renewable energy source produces the MOST electricity globally?',
    options: ['Solar', 'Nuclear', 'Hydroelectric', 'Wind'],
    answer: 2,
    fact: 'Hydroelectric power accounts for about 16% of global electricity — the most among renewables!',
    emoji: '⚡',
  },
  {
    q: 'What is the term for biodiversity loss caused by habitat destruction?',
    options: ['Eutrophication', 'Desertification', 'Fragmentation', 'Defaunation'],
    answer: 3,
    fact: 'Defaunation refers to the loss of animals and biodiversity from ecosystems.',
    emoji: '🦁',
  },
  {
    q: 'How much of the ocean\'s plastic comes from rivers?',
    options: ['10%', '40%', '80%', '60%'],
    answer: 2,
    fact: 'About 80% of ocean plastic pollution enters via rivers from land-based sources.',
    emoji: '🌊',
  },
  {
    q: 'Which country produces the MOST solar energy?',
    options: ['USA', 'Germany', 'China', 'India'],
    answer: 2,
    fact: 'China generates the most solar energy in the world, with massive solar farms.',
    emoji: '☀️',
  },
  {
    q: 'What is "carbon footprint"?',
    options: [
      'Footprints left in carbon dust',
      'Total greenhouse gas emissions by an activity',
      'A carbon-based shoe material',
      'The size of a country\'s coal mines',
    ],
    answer: 1,
    fact: 'Your carbon footprint is the total CO₂ you generate through daily activities like travel and diet.',
    emoji: '👣',
  },
  {
    q: 'Trees absorb CO₂ through a process called:',
    options: ['Respiration', 'Transpiration', 'Photosynthesis', 'Fermentation'],
    answer: 2,
    fact: 'Photosynthesis converts CO₂ + sunlight into oxygen and glucose — trees are natural carbon sinks!',
    emoji: '🌳',
  },
  {
    q: 'What does "sustainable development" mean?',
    options: [
      'Building more factories',
      'Development that meets present needs without harming future generations',
      'Using only solar power for buildings',
      'Planting trees in urban areas',
    ],
    answer: 1,
    fact: 'Sustainable development balances economic growth, social equity, and environmental protection.',
    emoji: '🌱',
  },
];

const TIME_PER_Q = 15; // seconds
const POINTS_CORRECT = 20;
const POINTS_BONUS_SPEED = 5; // extra pts if answered in <5s

const ClimateTrivia = () => {
  const navigate = useNavigate();
  const { user, addPoints } = useAuth();
  const [qIndex, setQIndex]         = useState(0);
  const [selected, setSelected]     = useState(null);
  const [revealed, setRevealed]     = useState(false);
  const [timeLeft, setTimeLeft]     = useState(TIME_PER_Q);
  const [score, setScore]           = useState(0);
  const [answers, setAnswers]       = useState([]);   // { correct: bool }
  const [finished, setFinished]     = useState(false);
  const timerRef = useRef(null);

  const q = QUESTIONS[qIndex];

  const endQuestion = useCallback((pickedIndex) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRevealed(true);
    setSelected(pickedIndex);

    const isCorrect = pickedIndex === q.answer;
    const speedBonus = timeLeft > (TIME_PER_Q - 5) ? POINTS_BONUS_SPEED : 0;
    const pts = isCorrect ? POINTS_CORRECT + speedBonus : 0;

    setScore((s) => s + pts);
    setAnswers((a) => [...a, { correct: isCorrect }]);
  }, [q, timeLeft]);

  // Timer
  useEffect(() => {
    if (revealed) return;
    setTimeLeft(TIME_PER_Q);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          endQuestion(-1); // timed out
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [qIndex, revealed]);

  const handleNext = () => {
    if (qIndex < QUESTIONS.length - 1) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      setFinished(true);
      addPoints(score);
    }
  };

  if (finished) {
    const correctCount = answers.filter((a) => a.correct).length;
    const pct = Math.round((correctCount / QUESTIONS.length) * 100);
    const grade = pct >= 80 ? '🏆 Eco Expert!' : pct >= 60 ? '🌿 Eco Learner' : '🌱 Keep Practicing';

    return (
      <div className="page-bg min-h-screen flex items-center justify-center px-4">
        <div className="relative z-10 glass-card p-10 max-w-md w-full text-center fade-in-up">
          <div className="text-6xl mb-3">{pct >= 80 ? '🏆' : pct >= 60 ? '🌿' : '🌱'}</div>
          <h2 className="text-3xl font-bold text-white mb-1">Quiz Complete!</h2>
          <p className="text-green-400 font-semibold text-lg mb-6">{grade}</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="stat-card">
              <p className="text-2xl font-bold text-green-400">+{score}</p>
              <p className="text-slate-500 text-xs">Points</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-bold text-blue-400">{correctCount}/{QUESTIONS.length}</p>
              <p className="text-slate-500 text-xs">Correct</p>
            </div>
            <div className="stat-card">
              <p className="text-2xl font-bold text-purple-400">{pct}%</p>
              <p className="text-slate-500 text-xs">Score</p>
            </div>
          </div>
          {/* Answer review */}
          <div className="flex justify-center gap-2 mb-8 flex-wrap">
            {answers.map((a, i) => (
              <span key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                ${a.correct ? 'bg-green-500/20 text-green-400 border border-green-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'}`}>
                {a.correct ? '✓' : '✗'}
              </span>
            ))}
          </div>
          <div className="space-y-3">
            <button onClick={() => { setQIndex(0); setScore(0); setAnswers([]); setRevealed(false); setSelected(null); setFinished(false); }} className="btn-eco w-full">🔄 Play Again</button>
            <button onClick={() => navigate('/games')} className="btn-outline w-full">← Back to Games</button>
          </div>
        </div>
      </div>
    );
  }

  const timerPct = (timeLeft / TIME_PER_Q) * 100;
  const timerColor = timeLeft > 8 ? '#22c55e' : timeLeft > 4 ? '#eab308' : '#ef4444';

  return (
    <div className="page-bg min-h-screen p-4">
      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={() => navigate('/games')} className="text-slate-400 hover:text-white text-sm mb-1 block">← Back</button>
            <h1 className="text-2xl font-bold text-white">🌍 Climate Action Trivia</h1>
          </div>
          <div className="flex gap-2">
            <span className="badge badge-gold">+{score} pts</span>
            <span className="badge badge-green">{qIndex + 1}/{QUESTIONS.length}</span>
          </div>
        </div>

        {/* Timer bar */}
        <div className="glass-card p-4 mb-5">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-slate-400">Time remaining</span>
            <span style={{ color: timerColor }} className="font-bold">{timeLeft}s</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3">
            <div
              className="h-3 rounded-full transition-all duration-1000"
              style={{ width: `${timerPct}%`, background: timerColor }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="glass-card p-8 mb-5 text-center fade-in-up" key={qIndex}>
          <div className="text-5xl mb-4">{q.emoji}</div>
          <h2 className="text-xl font-bold text-white leading-relaxed">{q.q}</h2>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
          {q.options.map((opt, i) => {
            let style = 'glass-card border border-white/10 hover:border-green-500/40 cursor-pointer text-slate-200 hover:text-white';
            if (revealed) {
              if (i === q.answer) style = 'border-2 border-green-500 bg-green-500/20 text-green-300';
              else if (i === selected && selected !== q.answer) style = 'border-2 border-red-500 bg-red-500/20 text-red-300';
              else style = 'glass-card border border-white/5 text-slate-500';
            }
            return (
              <button
                key={i}
                disabled={revealed}
                onClick={() => endQuestion(i)}
                className={`p-4 rounded-xl text-left font-medium text-sm transition-all ${style}`}
              >
                <span className="w-6 h-6 rounded-full bg-white/10 inline-flex items-center justify-center text-xs mr-2 font-bold">
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Fact reveal */}
        {revealed && (
          <div className="glass-card p-5 border border-blue-500/30 mb-5 fade-in-up">
            <p className="text-blue-300 text-sm font-semibold mb-1">💡 Did you know?</p>
            <p className="text-slate-300 text-sm">{q.fact}</p>
          </div>
        )}

        {revealed && (
          <button onClick={handleNext} className="btn-eco w-full text-base">
            {qIndex < QUESTIONS.length - 1 ? 'Next Question →' : '🎉 See Results'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ClimateTrivia;
