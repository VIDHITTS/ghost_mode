import { motion } from 'framer-motion';
import { useGhostData } from '../lib/api';

import RaceTrack from '../components/RaceTrack';
import StatsCard from '../components/StatsCard';

const Dashboard = () => {
  const { data, loading, error } = useGhostData(30);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-12 h-12 border-4 border-dark-800 border-t-ghost-500 rounded-full mb-6"></motion.div>
        <p className="text-dark-400 font-mono tracking-widest uppercase text-sm animate-pulse">Summoning Ghost...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel p-8 text-center max-w-xl mx-auto mt-20 border-neon-pink/30">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-white mb-2">Connection Error</h2>
        <p className="text-dark-300 mb-6">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-dark-800 hover:bg-dark-700 text-white rounded-lg transition-colors font-medium">Try Again</button>
      </div>
    );
  }

  const { today, ghost, kills, ghostAge } = data || {};

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-12"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
            Versus Ghost <span className="text-2xl opacity-50 font-normal">.</span>
          </h1>
          <p className="text-dark-300 text-lg flex items-center gap-2">
            Racing against your stats from <span className="text-ghost-400 font-mono font-bold bg-ghost-900/30 px-2 py-0.5 rounded">{ghostAge} days ago</span>
          </p>
        </div>
        
        {/* Kills Banner */}
        <div className="glass-panel px-6 py-3 flex items-center gap-4 bg-dark-900/60 border-dark-700">
          <div className="text-4xl">💀</div>
          <div>
            <div className="text-xs font-bold text-dark-400 tracking-wider uppercase mb-1">Ghost Kills</div>
            <div className="text-2xl font-black font-mono text-neon-cyan drop-shadow-md">
              {kills?.total || 0}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          icon="📚" label="Lectures" 
          value={today?.lectures?.attended || 0} max={today?.lectures?.total}
          ghostValue={ghost?.lectures_attended || 0} 
        />
        <StatsCard 
          icon="📝" label="Assignments" 
          value={today?.assignments?.done || 0} max={today?.assignments?.total}
          ghostValue={ghost?.assignments_done || 0} 
        />
        <StatsCard 
          icon="⚡" label="Experience (XP)" 
          value={today?.xp || 0} 
          ghostValue={ghost?.xp || 0} 
        />
        <StatsCard 
          icon="🔥" label="QOTD Streak" 
          value={today?.qotdStreak || 0} 
          ghostValue={ghost?.qotd_streak || 0} 
        />
      </motion.div>

      {/* Main Race Track UI */}
      <motion.div variants={itemVariants} className="mt-12">
        <div className="mb-6 flex justify-between items-end">
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>🏁</span> Live Race
          </h2>
          <div className="flex gap-4 text-xs font-bold uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-ghost-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
              <span className="text-dark-200">You (Winning)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-dark-600 rounded-full"></div>
              <span className="text-dark-400">You (Losing)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-md bg-dark-400"></div>
              <span className="text-dark-400">Ghost</span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 sm:p-8 flex flex-col gap-6 bg-dark-900/40">
          <RaceTrack 
            icon="📚" label="Lectures Attended"
            youValue={today?.lectures?.attended || 0} 
            ghostValue={ghost?.lectures_attended || 0}
            max={Math.max(today?.lectures?.total || 100, ghost?.lectures_total || 100)}
          />
          
          <RaceTrack 
            icon="📝" label="Assignments Completed"
            youValue={today?.assignments?.done || 0} 
            ghostValue={ghost?.assignments_done || 0}
            max={Math.max(today?.assignments?.total || 50, ghost?.assignments_total || 50)}
          />

          <RaceTrack 
            icon="⚡" label="Total XP"
            youValue={today?.xp || 0} 
            ghostValue={ghost?.xp || 0}
            max={Math.max(today?.xp || 1000, ghost?.xp || 1000) * 1.2} // +20% buffer for visual travel
          />

          <RaceTrack 
            icon="🏆" label="Leaderboard Rank"
            youValue={today?.leaderboardRank || 0} 
            ghostValue={ghost?.leaderboard_rank || 0}
            max={today?.leaderboard?.totalStudents || 200}
            isRank={true}
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
