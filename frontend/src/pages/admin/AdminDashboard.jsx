import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card">
    <div className={`text-3xl mb-3`}>{icon}</div>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
    <p className="text-slate-400 text-sm mt-1">{label}</p>
  </div>
);

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, lbRes] = await Promise.all([
          api.get('/leaderboard/admin-stats'),
          api.get('/leaderboard'),
        ]);
        setStats(statsRes.data.stats);
        setLeaderboard(lbRes.data.leaderboard || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="page-bg min-h-screen">
      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <div className="sidebar hidden md:flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-xl">🛡️</div>
            <span className="font-bold text-white text-lg">EcoLearn</span>
          </div>

          <div className="glass-card p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{user?.name}</p>
                <span className="badge badge-purple">Admin</span>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <p className="text-slate-500 text-xs px-2 mb-3 uppercase font-semibold tracking-wider">Navigation</p>
            {['Overview', 'Leaderboard'].map((item, i) => (
              <div key={item} className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-3 mb-1
                ${i === 0 ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'text-slate-400'}`}>
                <span>{i === 0 ? '📊' : '🏆'}</span> {item}
              </div>
            ))}
          </div>

          <button onClick={logout} className="btn-outline w-full mt-4 text-sm">
            Sign Out
          </button>
        </div>

        {/* Main */}
        <div className="flex-1 p-6 md:p-8">
          {/* Mobile header */}
          <div className="md:hidden flex items-center justify-between mb-6">
            <h1 className="font-bold text-white text-xl">🛡️ Admin Panel</h1>
            <button onClick={logout} className="btn-outline text-sm">Sign Out</button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-purple-400 text-lg">🌿 Loading analytics...</div>
            </div>
          ) : (
            <div className="fade-in-up space-y-8">
              {/* Header */}
              <div>
                <h2 className="text-2xl font-bold text-white">Institutional Overview</h2>
                <p className="text-slate-400 text-sm mt-0.5">Real-time EcoLearn platform analytics</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard icon="🎓" label="Total Students" value={stats?.totalStudents ?? 0} color="text-green-400" />
                <StatCard icon="📚" label="Total Teachers" value={stats?.totalTeachers ?? 0} color="text-blue-400" />
                <StatCard icon="📋" label="Tasks Created" value={stats?.totalTasks ?? 0} color="text-yellow-400" />
                <StatCard icon="✅" label="Tasks Completed" value={stats?.completedTasksCount ?? 0} color="text-emerald-400" />
                <StatCard icon="⭐" label="Points Distributed" value={(stats?.totalPointsDistributed ?? 0).toLocaleString()} color="text-purple-400" />
                <div className="stat-card flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-3xl mb-1">🌍</p>
                    <p className="text-slate-400 text-sm">Eco Impact</p>
                    <p className="text-xs text-green-400 mt-1">Growing 🌱</p>
                  </div>
                </div>
              </div>

              {/* Completion Rate */}
              {stats && stats.totalTasks > 0 && (
                <div className="glass-card p-6">
                  <h3 className="text-white font-semibold mb-4">Task Completion Rate</h3>
                  <div className="w-full bg-slate-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-1000"
                      style={{
                        width: `${Math.min(100, Math.round((stats.completedTasksCount / (stats.totalTasks * Math.max(stats.totalStudents, 1))) * 100))}%`
                      }}
                    />
                  </div>
                  <p className="text-slate-400 text-sm mt-2">
                    {stats.completedTasksCount} completions across {stats.totalTasks} tasks by {stats.totalStudents} students
                  </p>
                </div>
              )}

              {/* Leaderboard */}
              <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-5">
                  <h3 className="text-white font-semibold text-lg">🏆 Global Leaderboard</h3>
                  <span className="badge badge-gold">Top {leaderboard.length}</span>
                </div>
                <div className="space-y-2">
                  {leaderboard.map((leader, i) => (
                    <div
                      key={leader.id}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl
                        ${i === 0 ? 'lb-row-1' : i === 1 ? 'lb-row-2' : i === 2 ? 'lb-row-3' : 'glass-card'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg w-7">{medals[i] || `#${i + 1}`}</span>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white text-sm font-bold">
                          {leader.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-slate-200 font-medium">{leader.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-green-400 font-bold">{leader.totalPoints}</span>
                        <span className="text-slate-500 text-sm ml-1">pts</span>
                      </div>
                    </div>
                  ))}
                  {leaderboard.length === 0 && (
                    <p className="text-slate-500 text-center py-6">No student data yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
