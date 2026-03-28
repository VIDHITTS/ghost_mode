import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGhostData, useHistoryData, forecastQOTD } from '../lib/api';

import RaceTrack from '../components/RaceTrack';
import StatsCard from '../components/StatsCard';

const Dashboard = () => {
  const { data, loading: ghostLoading, error } = useGhostData(30);
  const { history, loading: historyLoading } = useHistoryData();
  
  // Forecast Widget State
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState(null);

  const handleRunForecast = async () => {
    setForecastLoading(true);
    try {
      // Mock titles for simulation
      const mockTitles = [
        "Valid Parentheses", "Merge Two Sorted Lists", "Maximum Subarray Sum",
        "Reverse Linked List", "Two Sum in Sorted Array", "Longest Substring Without Repeating",
        "Binary Tree Level Order", "Subarray Sum Equals K", "Rotate Array", "Min Stack"
      ];
      const res = await forecastQOTD(mockTitles);
      setForecastResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setForecastLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  if (ghostLoading || historyLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-12 h-12 border-4 border-dark-800 border-t-ghost-500 rounded-full mb-6"></motion.div>
        <p className="text-dark-400 font-mono tracking-widest uppercase text-sm animate-pulse">Initializing Dashboard...</p>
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

  // Mini Heatmap Logic
  const generateMiniGrid = () => {
    if (!history || history.length === 0) return [];
    const grid = Array.from({ length: 60 }, (_, i) => { // Last 60 days for dashboard
      const d = new Date();
      d.setDate(d.getDate() - (59 - i));
      return { date: d.toISOString().split('T')[0], value: 0 };
    });

    history.forEach(day => {
      const dayIndex = grid.findIndex(g => g.date === day.date);
      if (dayIndex !== -1) grid[dayIndex].value = day.lectures_attended + day.assignments_done + day.qotd_streak;
    });
    return grid;
  };

  const miniGridData = generateMiniGrid();
  const maxGridVal = Math.max(...miniGridData.map(d => d.value), 1);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6 pb-12 overflow-hidden">
      
      {/* Top Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-dark-900/40 p-5 rounded-2xl border border-dark-800 backdrop-blur-sm">
        <div className="flex flex-col">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            Command Center
          </h1>
          <p className="text-dark-300 text-sm mt-1">
            Analyzing current trajectory vs data from <span className="text-ghost-400 font-mono font-bold">{ghostAge} days ago</span>.
          </p>
        </div>
        
        <div className="flex gap-4">
           {/* Quick status indicators */}
           <div className="flex flex-col items-end">
             <span className="text-xs uppercase tracking-widest text-dark-400 font-bold mb-1">Status</span>
             <span className="text-sm font-mono text-neon-cyan flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></span> ONLINE
             </span>
           </div>
        </div>
      </motion.div>

      {/* Row 1: KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon="📚" label="Lectures" value={today?.lectures?.attended || 0} max={today?.lectures?.total} ghostValue={ghost?.lectures_attended || 0} />
        <StatsCard icon="📝" label="Assignments" value={today?.assignments?.done || 0} max={today?.assignments?.total} ghostValue={ghost?.assignments_done || 0} />
        <StatsCard icon="⚡" label="Experience (XP)" value={today?.xp || 0} ghostValue={ghost?.xp || 0} />
        <StatsCard icon="🔥" label="QOTD Streak" value={today?.qotdStreak || 0} ghostValue={ghost?.qotd_streak || 0} />
      </motion.div>

      {/* Row 2: Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2/3) - The Race Track */}
        <div className="lg:col-span-2 glass-panel p-6 sm:p-8 flex flex-col bg-dark-950/60 shadow-2xl">
          <div className="flex justify-between items-end border-b border-dark-800 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <span>🏁</span> Performance Race
              </h2>
              <p className="text-xs text-dark-400 mt-1">Live comparison with your historical baseline.</p>
            </div>
            <div className="flex gap-4 text-[10px] font-bold uppercase tracking-wider">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-ghost-500 shadow-[0_0_8px_rgba(99,102,241,0.8)]"></div><span className="text-dark-200">Leading</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-md bg-dark-500"></div><span className="text-dark-400">Trailing (Ghost)</span></div>
            </div>
          </div>

          <div className="flex flex-col gap-5 flex-1 justify-center">
            <RaceTrack icon="📚" label="Lectures" youValue={today?.lectures?.attended || 0} ghostValue={ghost?.lectures_attended || 0} max={today?.lectures?.total || 100} />
            <RaceTrack icon="📝" label="Assignments" youValue={today?.assignments?.done || 0} ghostValue={ghost?.assignments_done || 0} max={today?.assignments?.total || 50} />
            <RaceTrack icon="⚡" label="XP" youValue={today?.xp || 0} ghostValue={ghost?.xp || 0} max={Math.max(today?.xp || 1000, ghost?.xp || 1000) * 1.2} />
            <RaceTrack icon="🏆" label="Rank" youValue={today?.leaderboardRank || 0} ghostValue={ghost?.leaderboard_rank || 0} max={today?.leaderboard?.totalStudents || 200} isRank={true} />
          </div>
        </div>

        {/* Right Column (1/3) - AI Forecast Widget */}
        <div className="glass-panel p-6 flex flex-col justify-between bg-gradient-to-b from-dark-900 to-dark-950 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-neon-purple/5 rounded-full blur-[50px] pointer-events-none"></div>
          
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2 mb-1">
              <span className="text-neon-purple drop-shadow-[0_0_8px_rgba(191,0,255,0.5)]">AI</span> Forecaster
            </h2>
            <p className="text-xs text-dark-400 mb-6">Predict tomorrow's QOTD topic.</p>
          </div>

          {forecastLoading ? (
             <div className="flex-1 flex flex-col items-center justify-center py-8">
               <div className="w-10 h-10 border-2 border-neon-purple/20 border-t-neon-purple rounded-full animate-spin mb-4"></div>
               <span className="text-xs font-mono text-neon-purple animate-pulse">Analyzing patterns...</span>
             </div>
          ) : forecastResult ? (
             <motion.div initial={{opacity: 0, scale: 0.95}} animate={{opacity: 1, scale: 1}} className="flex-1 flex flex-col justify-center">
               <div className="text-[10px] font-bold tracking-widest text-dark-400 uppercase mb-1">Highest Probability</div>
               <div className="text-3xl font-black text-white leading-none mb-3 tracking-tight">{forecastResult.prediction}</div>
               
               <div className="flex justify-between items-center mb-1 mt-4">
                 <span className="text-[10px] uppercase font-bold text-dark-400">Confidence</span>
                 <span className="text-xs font-mono text-neon-cyan">{forecastResult.confidence}%</span>
               </div>
               <div className="w-full h-1.5 bg-dark-800 rounded-full overflow-hidden mb-6">
                 <div className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan" style={{width: `${forecastResult.confidence}%`}}></div>
               </div>

               <div className="text-xs text-dark-300 p-3 bg-dark-950 rounded border border-dark-800 font-mono leading-relaxed line-clamp-3">
                 {forecastResult.analysis}
               </div>
               
               <button onClick={() => setForecastResult(null)} className="mt-4 text-[10px] uppercase tracking-widest text-dark-500 hover:text-white transition-colors text-right w-full">Reset</button>
             </motion.div>
          ) : (
             <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
               <div className="text-4xl mb-4 opacity-70 border border-dark-700 w-16 h-16 rounded-full flex items-center justify-center bg-dark-800/50">🔮</div>
               <button onClick={handleRunForecast} className="w-full py-3 bg-dark-800 hover:bg-dark-700 border border-dark-700 hover:border-neon-purple/50 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-all">
                 Run Analysis
               </button>
             </div>
          )}
        </div>
      </motion.div>

      {/* Row 3: Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column (1/4) - Mini Kills */}
        <div className="glass-panel p-6 bg-dark-900 border-dark-800 flex flex-col">
          <div className="flex justify-between items-center mb-6 border-b border-dark-800 pb-3">
            <h2 className="text-md font-bold tracking-tight text-white flex items-center gap-2">
              💀 Ghost Kills
            </h2>
            <span className="text-xl font-black font-mono text-neon-cyan">{kills?.total || 0}</span>
          </div>

          <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
            {kills?.list?.length === 0 ? (
              <div className="text-center py-6 text-dark-400 text-sm">Ghost is winning everywhere.</div>
            ) : (
              kills?.list?.slice(0, 4).map(kill => (
                <div key={kill.metric} className="p-3 bg-dark-950/50 rounded-lg border border-dark-800/50 flex justify-between items-center group hover:border-neon-cyan/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{kill.icon}</span>
                    <span className="text-xs font-bold text-dark-200">{kill.metric}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-bold text-neon-cyan drop-shadow-[0_0_5px_rgba(0,255,245,0.4)]">{kill.you}</div>
                  </div>
                </div>
              ))
            )}
            {kills?.list?.length > 4 && (
               <div className="text-[10px] text-center text-dark-400 uppercase tracking-widest mt-2">+ {kills.list.length - 4} more</div>
            )}
          </div>
        </div>

        {/* Right Column (3/4) - Activity Pulse */}
        <div className="lg:col-span-3 glass-panel p-6 bg-dark-950 border-dark-800 relative overflow-hidden">
          <h2 className="text-md font-bold tracking-tight text-white flex items-center gap-2 mb-6">
            🔥 Activity Pulse (60 Days)
          </h2>
          
          <div className="h-full min-h-[120px] pb-4">
            <div className="flex gap-1 h-full items-end pb-2">
              {miniGridData.map((day, i) => {
                const height = day.value === 0 ? '4px' : `${Math.max(15, (day.value / maxGridVal) * 100)}%`;
                const isHigh = day.value > (maxGridVal * 0.6);
                return (
                  <div key={i} className="flex-1 flex flex-col justify-end group relative h-[80px]">
                    <div 
                      className={`w-full rounded-t-sm transition-all duration-300 ${day.value === 0 ? 'bg-dark-800' : isHigh ? 'bg-neon-cyan/80 shadow-[0_0_8px_rgba(0,255,245,0.5)]' : 'bg-ghost-600'}`}
                      style={{ height }}
                    ></div>
                    {/* Tooltip */}
                    <div className="absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 bg-dark-900 border border-dark-700 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-10 transition-opacity">
                      {day.date}: <span className="text-white font-mono">{day.value} pts</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex justify-between text-[10px] font-mono text-dark-500 uppercase tracking-widest mt-2 border-t border-dark-800 pt-3">
              <span>{miniGridData[0]?.date}</span>
              <span>Today</span>
            </div>
          </div>
        </div>
        
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
