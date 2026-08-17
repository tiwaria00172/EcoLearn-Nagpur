import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/* ─── BUILDINGS CATALOGUE ─────────────────────────────────── */
const BUILDINGS = [
  {
    id: 'solar',
    name: 'Solar Farm',
    desc: 'Clean renewable energy',
    emoji: '☀️',
    cost: 200,
    energy: +50,
    pollution: -20,
    happiness: +5,
    color: '#fef08a',
    border: '#eab308',
    badge: 'bg-yellow-100 text-yellow-700',
  },
  {
    id: 'wind',
    name: 'Wind Farm',
    desc: 'Harness the power of wind',
    emoji: '💨',
    cost: 250,
    energy: +60,
    pollution: -25,
    happiness: +3,
    color: '#e0e7ff',
    border: '#6366f1',
    badge: 'bg-indigo-100 text-indigo-700',
  },
  {
    id: 'house',
    name: 'Eco House',
    desc: 'Energy-efficient housing',
    emoji: '🏠',
    cost: 150,
    energy: -10,
    pollution: +8,
    happiness: +15,
    color: '#d1fae5',
    border: '#10b981',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  {
    id: 'park',
    name: 'City Park',
    desc: 'Green space for citizens',
    emoji: '🌳',
    cost: 100,
    energy: 0,
    pollution: -15,
    happiness: +20,
    color: '#dcfce7',
    border: '#22c55e',
    badge: 'bg-green-100 text-green-700',
  },
  {
    id: 'recycling',
    name: 'Recycling Center',
    desc: 'Waste management facility',
    emoji: '♻️',
    cost: 180,
    energy: -5,
    pollution: -30,
    happiness: +10,
    color: '#cffafe',
    border: '#06b6d4',
    badge: 'bg-cyan-100 text-cyan-700',
  },
  {
    id: 'ev',
    name: 'EV Charging Station',
    desc: 'Electric vehicle support',
    emoji: '⚡',
    cost: 120,
    energy: -15,
    pollution: -10,
    happiness: +8,
    color: '#fce7f3',
    border: '#ec4899',
    badge: 'bg-pink-100 text-pink-700',
  },
  {
    id: 'hydro',
    name: 'Hydro Power Plant',
    desc: 'Clean river energy',
    emoji: '💧',
    cost: 300,
    energy: +80,
    pollution: -35,
    happiness: +5,
    color: '#dbeafe',
    border: '#3b82f6',
    badge: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'garden',
    name: 'Community Garden',
    desc: 'Local food & green lungs',
    emoji: '🥦',
    cost: 80,
    energy: 0,
    pollution: -12,
    happiness: +12,
    color: '#f0fdf4',
    border: '#84cc16',
    badge: 'bg-lime-100 text-lime-700',
  },
];

const GRID_ROWS = 5;
const GRID_COLS = 6;
const TIMER_SECONDS = 180; // 3 minutes

const getGrade = (happiness, pollution, energy) => {
  const score = happiness * 0.4 - pollution * 0.35 + energy * 0.25;
  if (score >= 120) return { label: '🏆 Eco Utopia', color: '#22c55e' };
  if (score >= 70)  return { label: '🌿 Green City',  color: '#10b981' };
  if (score >= 30)  return { label: '🌱 Good City',   color: '#eab308' };
  return                  { label: '⚠️ Needs Work',   color: '#ef4444' };
};

/* ─── STAT PILL ─────────────────────────────────────────────── */
const StatPill = ({ icon, label, value, color, warn }) => (
  <div className="flex flex-col items-center px-4 py-2 rounded-xl border"
    style={{ background: '#fff', borderColor: warn ? '#ef4444' : '#e2e8f0', minWidth: 72 }}>
    <span className="text-lg">{icon}</span>
    <span className="font-bold text-base" style={{ color: warn ? '#ef4444' : color }}>{value}</span>
    <span className="text-xs text-slate-400">{label}</span>
  </div>
);

/* ─── BUILDING CARD (sidebar) ────────────────────────────────── */
const BuildingCard = ({ building, selected, onSelect, canAfford }) => (
  <div
    onClick={() => canAfford && onSelect(building)}
    className="rounded-xl p-3 cursor-pointer transition-all mb-2 select-none"
    style={{
      background: building.color,
      border: `2px solid ${selected ? building.border : 'transparent'}`,
      outline: selected ? `3px solid ${building.border}` : 'none',
      opacity: canAfford ? 1 : 0.45,
      transform: selected ? 'scale(1.02)' : 'scale(1)',
      cursor: canAfford ? 'pointer' : 'not-allowed',
    }}
  >
    <div className="flex items-center gap-2 mb-1">
      <span className="text-xl">{building.emoji}</span>
      <span className="font-semibold text-slate-800 text-sm">{building.name}</span>
    </div>
    <p className="text-xs text-slate-500 mb-2">{building.desc}</p>
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm font-bold text-slate-700">${building.cost}</span>
      {building.energy !== 0 && (
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${building.energy > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
          {building.energy > 0 ? '+' : ''}{building.energy} ⚡
        </span>
      )}
      {building.pollution !== 0 && (
        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${building.pollution < 0 ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-600'}`}>
          {building.pollution > 0 ? '+' : ''}{building.pollution} 🏭
        </span>
      )}
    </div>
  </div>
);

/* ─── MAIN GAME ──────────────────────────────────────────────── */
const EcoCityGame = () => {
  const navigate = useNavigate();
  const { user, addPoints } = useAuth();

  const [grid, setGrid]           = useState(() => Array(GRID_ROWS * GRID_COLS).fill(null));
  const [budget, setBudget]       = useState(1200);
  const [energy, setEnergy]       = useState(20);
  const [pollution, setPollution] = useState(0);
  const [happiness, setHappiness] = useState(50);
  const [timeLeft, setTimeLeft]   = useState(TIMER_SECONDS);
  const [selected, setSelected]   = useState(null); // building id
  const [finished, setFinished]   = useState(false);
  const [hoveredCell, setHoveredCell] = useState(null);
  const timerRef = useRef(null);

  const grade = getGrade(happiness, pollution, energy);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const finish = useCallback(() => {
    clearInterval(timerRef.current);
    setFinished(true);
    const pts = Math.max(0, Math.round(happiness * 1.5 - pollution * 0.5 + energy * 0.3));
    addPoints(pts);
  }, [happiness, pollution, energy, addPoints]);

  // Countdown
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); finish(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [finish]);

  const placeBuilding = (cellIndex) => {
    if (!selected || grid[cellIndex] || finished) return;
    const b = BUILDINGS.find((b) => b.id === selected);
    if (!b || budget < b.cost) return;

    setGrid((prev) => { const g = [...prev]; g[cellIndex] = b; return g; });
    setBudget((v) => v - b.cost);
    setEnergy((v) => v + b.energy);
    setPollution((v) => Math.max(0, v + b.pollution));
    setHappiness((v) => v + b.happiness);
    setSelected(null);
  };

  const removeBuilding = (cellIndex) => {
    const b = grid[cellIndex];
    if (!b) return;
    setGrid((prev) => { const g = [...prev]; g[cellIndex] = null; return g; });
    setBudget((v) => v + b.cost);
    setEnergy((v) => v - b.energy);
    setPollution((v) => Math.max(0, v - b.pollution));
    setHappiness((v) => v - b.happiness);
  };

  const placedCount = grid.filter(Boolean).length;

  /* ─── FINISH SCREEN ────────────────────────────────────── */
  if (finished) {
    const pts = Math.max(0, Math.round(happiness * 1.5 - pollution * 0.5 + energy * 0.3));
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#f0fdf4' }}>
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="text-6xl mb-3">🌇</div>
          <h2 className="text-3xl font-bold text-slate-800 mb-1">City Complete!</h2>
          <p className="font-bold text-xl mb-6" style={{ color: grade.color }}>{grade.label}</p>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { icon: '💰', label: 'Budget Left', val: `$${budget}`, color: '#eab308' },
              { icon: '⚡', label: 'Energy',      val: energy,       color: '#22c55e' },
              { icon: '🏭', label: 'Pollution',   val: pollution,    color: '#3b82f6' },
              { icon: '😊', label: 'Happiness',   val: happiness,    color: '#a855f7' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: '#f8fafc' }}>
                <p className="text-sm text-slate-400 mb-1">{s.icon} {s.label}</p>
                <p className="text-2xl font-bold" style={{ color: s.color }}>{s.val}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4 mb-6" style={{ background: '#f0fdf4' }}>
            <p className="text-slate-500 text-sm">Buildings placed</p>
            <p className="text-3xl font-bold text-green-600">{placedCount} / {GRID_ROWS * GRID_COLS}</p>
          </div>
          <div className="rounded-xl py-4 mb-6" style={{ background: '#fef9c3' }}>
            <p className="text-slate-500 text-sm">Points Earned</p>
            <p className="text-4xl font-bold text-yellow-600">+{pts}</p>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => { setGrid(Array(GRID_ROWS * GRID_COLS).fill(null)); setBudget(1200); setEnergy(20); setPollution(0); setHappiness(50); setTimeLeft(TIMER_SECONDS); setFinished(false); setSelected(null); }}
              className="w-full py-3 rounded-xl font-bold text-white" style={{ background: '#22c55e' }}>
              🔄 Play Again
            </button>
            <button onClick={() => navigate('/games')} className="w-full py-3 rounded-xl font-bold text-slate-600 border border-slate-200">
              ← Back to Games
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── GAME SCREEN ──────────────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      {/* ── TOP BAR ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/games')} className="text-slate-400 hover:text-slate-700 text-sm mr-1">←</button>
            <h1 className="text-xl font-bold text-slate-800">Sustainable City Planner</h1>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-orange-500 text-xs">🔥</span>
            <span className="text-sm font-semibold" style={{ color: grade.color }}>{grade.label}</span>
          </div>
        </div>
        {/* Stats */}
        <div className="flex gap-2 flex-wrap">
          <StatPill icon="💰" label="Budget" value={`$${budget}`} color="#eab308" warn={budget < 100} />
          <StatPill icon="⚡" label="Energy" value={energy} color="#22c55e" />
          <StatPill icon="🏭" label="Pollution" value={pollution} color="#3b82f6" />
          <StatPill icon="😊" label="Happiness" value={happiness} color="#a855f7" />
          <StatPill icon="⏱️" label="Time Left" value={formatTime(timeLeft)} color="#f97316" warn={timeLeft < 30} />
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="flex gap-0 h-[calc(100vh-88px)] overflow-hidden">
        {/* ── SIDEBAR ── */}
        <div className="w-72 bg-white border-r border-slate-100 p-4 overflow-y-auto flex-shrink-0">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-7 h-7 rounded-lg flex items-center justify-center text-base" style={{ background: '#f0fdf4' }}>🏢</span>
            <h2 className="font-bold text-slate-700">Buildings</h2>
          </div>
          {selected && (
            <div className="mb-3 text-xs text-center py-2 px-3 rounded-lg font-medium" style={{ background: '#f0fdf4', color: '#16a34a' }}>
              ✅ Click a grid cell to place building
            </div>
          )}
          {BUILDINGS.map((b) => (
            <BuildingCard
              key={b.id}
              building={b}
              selected={selected === b.id}
              canAfford={budget >= b.cost}
              onSelect={(b) => setSelected(b.id === selected ? null : b.id)}
            />
          ))}
          <div className="mt-4 text-center">
            <button
              onClick={finish}
              className="w-full py-2.5 rounded-xl font-bold text-white text-sm"
              style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
            >
              🏁 Finish City
            </button>
          </div>
        </div>

        {/* ── CITY GRID ── */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-green-500">🌿</span>
            <h2 className="font-bold text-slate-700 text-lg">Your Sustainable City</h2>
            <span className="text-xs text-slate-400 ml-2">{placedCount} buildings placed</span>
            {selected && (
              <span className="text-xs font-medium px-2 py-1 rounded-full ml-2" style={{ background: '#fef9c3', color: '#854d0e' }}>
                Placing: {BUILDINGS.find(b => b.id === selected)?.emoji} {BUILDINGS.find(b => b.id === selected)?.name}
              </span>
            )}
          </div>

          {/* Grid */}
          <div
            className="inline-grid gap-2"
            style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 100px)` }}
          >
            {grid.map((cell, i) => {
              const isHovered = hoveredCell === i;
              const selectedBuilding = BUILDINGS.find(b => b.id === selected);
              const canPlace = selected && !cell;
              return (
                <div
                  key={i}
                  onClick={() => cell ? removeBuilding(i) : placeBuilding(i)}
                  onMouseEnter={() => setHoveredCell(i)}
                  onMouseLeave={() => setHoveredCell(null)}
                  className="relative flex flex-col items-center justify-center rounded-xl transition-all select-none"
                  style={{
                    width: 100,
                    height: 100,
                    cursor: cell ? 'pointer' : canPlace ? 'cell' : 'default',
                    background: cell
                      ? cell.color
                      : isHovered && selectedBuilding
                        ? selectedBuilding.color
                        : 'rgba(220,252,231,0.5)',
                    border: cell
                      ? `2px solid ${cell.border}`
                      : isHovered && selectedBuilding
                        ? `2px dashed ${selectedBuilding.border}`
                        : '2px dashed #86efac',
                    transform: isHovered && (canPlace || cell) ? 'scale(1.04)' : 'scale(1)',
                    boxShadow: cell ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {cell ? (
                    <>
                      <span className="text-3xl mb-1">{cell.emoji}</span>
                      <span className="text-xs font-semibold text-slate-600">{cell.name.split(' ')[0]}</span>
                      {isHovered && (
                        <span className="absolute top-1 right-1 text-xs text-red-400 font-bold">✕</span>
                      )}
                    </>
                  ) : isHovered && selectedBuilding ? (
                    <>
                      <span className="text-3xl mb-1 opacity-70">{selectedBuilding.emoji}</span>
                      <span className="text-xs" style={{ color: selectedBuilding.border }}>Place here</span>
                    </>
                  ) : (
                    <span className="text-slate-300 text-xl">·</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-5 text-xs text-slate-400 flex gap-4">
            <span>💡 Click a building → click a cell to place</span>
            <span>🗑️ Click a placed building to remove it (refunds cost)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcoCityGame;
