import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const ITEMS = [
  { id: 1, name: 'Plastic Bottle',   emoji: '🍶', bin: 'plastic'  },
  { id: 2, name: 'Newspaper',        emoji: '📰', bin: 'paper'    },
  { id: 3, name: 'Glass Jar',        emoji: '🫙', bin: 'glass'    },
  { id: 4, name: 'Apple Core',       emoji: '🍎', bin: 'organic'  },
  { id: 5, name: 'Cardboard Box',    emoji: '📦', bin: 'paper'    },
  { id: 6, name: 'Aluminium Can',    emoji: '🥤', bin: 'plastic'  },
  { id: 7, name: 'Wine Bottle',      emoji: '🍾', bin: 'glass'    },
  { id: 8, name: 'Banana Peel',      emoji: '🍌', bin: 'organic'  },
  { id: 9, name: 'Plastic Bag',      emoji: '🛍️', bin: 'plastic'  },
  { id:10, name: 'Book',             emoji: '📚', bin: 'paper'    },
  { id:11, name: 'Broken Mirror',    emoji: '🪞', bin: 'glass'    },
  { id:12, name: 'Coffee Grounds',   emoji: '☕', bin: 'organic'  },
];

const BINS = [
  { id: 'plastic', label: 'Plastic',  emoji: '🛍️', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
  { id: 'paper',   label: 'Paper',    emoji: '📄', color: '#eab308', bg: 'rgba(234,179,8,0.15)'  },
  { id: 'glass',   label: 'Glass',    emoji: '🫙', color: '#06b6d4', bg: 'rgba(6,182,212,0.15)'  },
  { id: 'organic', label: 'Organic',  emoji: '🌿', color: '#22c55e', bg: 'rgba(34,197,94,0.15)'  },
];

const POINTS_PER_CORRECT = 10;

const RecyclingGame = () => {
  const navigate = useNavigate();
  const { user, addPoints } = useAuth();

  const [items, setItems]         = useState(() => [...ITEMS].sort(() => Math.random() - 0.5));
  const [score, setScore]         = useState(0);
  const [correct, setCorrect]     = useState(0);
  const [wrong, setWrong]         = useState(0);
  const [feedback, setFeedback]   = useState(null); // { msg, ok }
  const [dragId, setDragId]       = useState(null);
  const [completed, setCompleted] = useState(false);
  const [hoveredBin, setHoveredBin] = useState(null);
  const feedbackTimer = useRef(null);

  const showFeedback = (msg, ok) => {
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    setFeedback({ msg, ok });
    feedbackTimer.current = setTimeout(() => setFeedback(null), 1200);
  };

  const handleDrop = async (binId) => {
    setHoveredBin(null);
    if (!dragId) return;

    const item = items.find((i) => i.id === dragId);
    if (!item) return;

    setItems((prev) => prev.filter((i) => i.id !== dragId));
    setDragId(null);

    if (item.bin === binId) {
      showFeedback(`✅ Correct! ${item.emoji} goes in ${binId}`, true);
      const newScore = score + POINTS_PER_CORRECT;
      setScore(newScore);
      setCorrect((c) => c + 1);

      const remaining = items.filter((i) => i.id !== item.id);
      if (remaining.length === 0) {
        setCompleted(true);
        addPoints(newScore);
      }
    } else {
      showFeedback(`❌ Oops! ${item.emoji} doesn't go in ${binId}`, false);
      setWrong((w) => w + 1);
      // Put item back at end
      setItems((prev) => [...prev, item]);
    }
  };

  const restart = () => {
    setItems([...ITEMS].sort(() => Math.random() - 0.5));
    setScore(0); setCorrect(0); setWrong(0);
    setCompleted(false); setFeedback(null);
  };

  if (completed) {
    const accuracy = Math.round((correct / (correct + wrong)) * 100);
    return (
      <div className="page-bg min-h-screen flex items-center justify-center px-4">
        <div className="relative z-10 glass-card p-10 max-w-md w-full text-center fade-in-up">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-white mb-2">Well Done!</h2>
          <p className="text-slate-400 mb-6">You sorted all the recycling correctly!</p>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="stat-card text-center">
              <p className="text-2xl font-bold text-green-400">+{score}</p>
              <p className="text-slate-500 text-xs">Points</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-2xl font-bold text-blue-400">{correct}</p>
              <p className="text-slate-500 text-xs">Correct</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-2xl font-bold text-yellow-400">{accuracy}%</p>
              <p className="text-slate-500 text-xs">Accuracy</p>
            </div>
          </div>
          <div className="space-y-3">
            <button onClick={restart} className="btn-eco w-full">🔄 Play Again</button>
            <button onClick={() => navigate('/games')} className="btn-outline w-full">← Back to Games</button>
          </div>
        </div>
      </div>
    );
  }

  const currentItem = items[0];

  return (
    <div className="page-bg min-h-screen p-4">
      <div className="relative z-10 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <button onClick={() => navigate('/games')} className="text-slate-400 hover:text-white text-sm mb-1">← Back</button>
            <h1 className="text-2xl font-bold text-white">♻️ Eco Recycling Master</h1>
          </div>
          <div className="flex gap-3">
            <span className="badge badge-green">✅ {correct}</span>
            <span className="badge" style={{background:'rgba(239,68,68,0.15)', color:'#f87171'}}>❌ {wrong}</span>
            <span className="badge badge-gold">+{score} pts</span>
          </div>
        </div>

        {/* Progress */}
        <div className="glass-card p-4 mb-6">
          <div className="flex justify-between text-xs text-slate-400 mb-1.5">
            <span>Progress</span>
            <span>{ITEMS.length - items.length}/{ITEMS.length} sorted</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${((ITEMS.length - items.length) / ITEMS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Feedback toast */}
        {feedback && (
          <div
            className={`text-center py-3 px-5 rounded-xl mb-4 font-semibold text-sm fade-in-up
              ${feedback.ok
                ? 'bg-green-500/20 border border-green-500/40 text-green-300'
                : 'bg-red-500/20 border border-red-500/40 text-red-300'}`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Current item to sort */}
        {currentItem && (
          <div className="text-center mb-8">
            <p className="text-slate-400 text-sm mb-3">Drag this item to the correct bin:</p>
            <div
              draggable
              onDragStart={() => setDragId(currentItem.id)}
              onDragEnd={() => setDragId(null)}
              className="inline-flex flex-col items-center gap-2 glass-card px-10 py-6 cursor-grab active:cursor-grabbing
                border border-white/20 hover:border-green-500/40 transition-all"
              style={{ userSelect: 'none' }}
            >
              <span className="text-6xl">{currentItem.emoji}</span>
              <span className="text-white font-semibold">{currentItem.name}</span>
              <span className="text-slate-500 text-xs">Drag to the correct bin ↓</span>
            </div>
          </div>
        )}

        {/* Bins */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {BINS.map((bin) => (
            <div
              key={bin.id}
              onDragOver={(e) => { e.preventDefault(); setHoveredBin(bin.id); }}
              onDragLeave={() => setHoveredBin(null)}
              onDrop={() => handleDrop(bin.id)}
              className="rounded-2xl p-5 flex flex-col items-center gap-2 transition-all duration-200 cursor-pointer select-none"
              style={{
                background: hoveredBin === bin.id ? bin.bg : 'rgba(255,255,255,0.04)',
                border: `2px ${hoveredBin === bin.id ? 'solid' : 'dashed'} ${bin.color}`,
                transform: hoveredBin === bin.id ? 'scale(1.05)' : 'scale(1)',
              }}
            >
              <span className="text-4xl">{bin.emoji}</span>
              <span className="font-semibold text-white">{bin.label}</span>
              {hoveredBin === bin.id && (
                <span className="text-xs" style={{ color: bin.color }}>Drop here!</span>
              )}
            </div>
          ))}
        </div>

        {/* Remaining items list (small) */}
        <div className="mt-6 glass-card p-4">
          <p className="text-slate-500 text-xs mb-2">Remaining items ({items.length}):</p>
          <div className="flex flex-wrap gap-2">
            {items.map((item, i) => (
              <span key={item.id} className={`text-lg ${i === 0 ? 'opacity-100' : 'opacity-40'}`}>{item.emoji}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecyclingGame;
