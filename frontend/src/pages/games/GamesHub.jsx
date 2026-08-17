import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const games = [
  {
    id: 'recycling',
    title: 'Eco Recycling Master',
    description: 'Drag and drop waste items into the correct recycling bins to save the planet!',
    icon: '♻️',
    color: 'from-green-500 to-emerald-600',
    border: 'border-green-500/30',
    glow: 'rgba(34,197,94,0.15)',
    points: 150,
    time: '3-5 min',
    difficulty: 'Easy',
    diffColor: 'text-green-400',
    route: '/games/recycling',
  },
  {
    id: 'trivia',
    title: 'Climate Action Trivia',
    description: 'Race against the clock to answer environmental questions correctly!',
    icon: '🌍',
    color: 'from-blue-500 to-cyan-500',
    border: 'border-blue-500/30',
    glow: 'rgba(14,165,233,0.15)',
    points: 200,
    time: '5-8 min',
    difficulty: 'Medium',
    diffColor: 'text-yellow-400',
    route: '/games/trivia',
  },
  {
    id: 'city',
    title: 'Eco City Planner',
    description: 'Make eco-decisions to build a sustainable green city and earn a high eco-score!',
    icon: '🌇',
    color: 'from-purple-500 to-indigo-600',
    border: 'border-purple-500/30',
    glow: 'rgba(168,85,247,0.15)',
    points: 250,
    time: '5-10 min',
    difficulty: 'Medium',
    diffColor: 'text-yellow-400',
    route: '/games/city',
  },
  {
    id: 'tree-clicker',
    title: 'Plant a Tree',
    description: 'Grow a virtual forest, absorb CO₂, and pledge to plant real trees!',
    icon: '🌱',
    color: 'from-emerald-500 to-green-600',
    border: 'border-emerald-500/30',
    glow: 'rgba(16,185,129,0.15)',
    points: 200,
    time: '5-10 min',
    difficulty: 'Easy',
    diffColor: 'text-green-400',
    route: '/games/tree-clicker',
  },
];

const GamesHub = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen page-bg">
      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div
          className="rounded-2xl p-8 mb-10 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)' }}
        >
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">🎮</span>
              <h1 className="text-3xl font-bold text-white">Interactive Eco Games</h1>
            </div>
            <p className="text-purple-200 mb-4">
              Learn through play! Complete games to earn points and unlock achievements.
            </p>
            <div className="flex gap-3">
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                ⭐ {user?.totalPoints ?? 0} Points
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                🏆 Level {Math.floor((user?.totalPoints ?? 0) / 200) + 1}
              </span>
            </div>
          </div>
          {/* Decorative gamepad */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-8xl opacity-10 select-none hidden md:block">
            🎮
          </div>
        </div>

        {/* Back button */}
        <button
          onClick={() => navigate('/student-dashboard')}
          className="btn-outline mb-6 text-sm"
        >
          ← Back to Dashboard
        </button>

        {/* Games Grid */}
        <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 text-sm">▶</span>
          Interactive Games
        </h2>
        <div className="grid md:grid-cols-3 gap-5 mb-10">
          {games.map((game) => (
            <div
              key={game.id}
              className="glass-card task-card overflow-hidden"
              style={{ borderColor: `rgba(255,255,255,0.1)` }}
            >
              {/* Top colored stripe */}
              <div className={`h-1.5 bg-gradient-to-r ${game.color}`} />

              <div className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl`}
                    style={{ background: game.glow }}
                  >
                    {game.icon}
                  </div>
                  <span className="text-green-400 font-bold text-lg">+{game.points}<span className="text-slate-500 text-xs font-normal ml-0.5">pts</span></span>
                </div>

                <h3 className="text-white font-bold text-base mb-1.5">{game.title}</h3>
                <p className="text-slate-400 text-sm mb-4 leading-relaxed">{game.description}</p>

                <div className="flex gap-3 text-xs text-slate-500 mb-5">
                  <span>⏱ {game.time}</span>
                  <span className={game.diffColor}>{game.difficulty}</span>
                </div>

                <button
                  onClick={() => navigate(game.route)}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2
                    bg-gradient-to-r ${game.color} hover:opacity-90 transition-opacity`}
                >
                  ▶ Play Now
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info banner */}
        <div className="glass-card p-5 border border-purple-500/20">
          <p className="text-slate-400 text-sm text-center">
            🌱 <strong className="text-white">Earn real points</strong> by completing games — they count towards your leaderboard ranking!
          </p>
        </div>
      </div>
    </div>
  );
};

export default GamesHub;
