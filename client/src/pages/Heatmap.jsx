import { useState } from 'react';
import { motion } from 'framer-motion';
import { useHistoryData } from '../lib/api';

const Heatmap = () => {
  const { history, loading } = useHistoryData();
  const [activeTab, setActiveTab] = useState('lectures'); // lectures, assignments, xp, qotd

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  // Generate a calendar grid for the last 90 days
  const generateGrid = () => {
    if (!history || history.length === 0) return [];
    
    // Create an empty 90-day array
    const grid = Array.from({ length: 90 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (89 - i));
      return {
        date: d.toISOString().split('T')[0],
        value: 0,
        ghostValue: 0,
      };
    });

    // Fill with actual data
    history.forEach(day => {
      const dayIndex = grid.findIndex(g => g.date === day.date);
      if (dayIndex !== -1) {
        let val = 0;
        if (activeTab === 'lectures') val = day.lectures_attended || 0;
        if (activeTab === 'assignments') val = day.assignments_done || 0;
        if (activeTab === 'xp') val = day.xp || 0;
        if (activeTab === 'qotd') val = day.qotd_streak || 0;
        
        grid[dayIndex].value = val;
        
        // Ghost value is the value from 30 days Prior to this day
        const ghostDay = history.find(h => {
          const hd = new Date(h.date);
          const gd = new Date(day.date);
          gd.setDate(gd.getDate() - 30);
          return hd.toISOString().split('T')[0] === gd.toISOString().split('T')[0];
        });
        
        if (ghostDay) {
          if (activeTab === 'lectures') grid[dayIndex].ghostValue = ghostDay.lectures_attended || 0;
          if (activeTab === 'assignments') grid[dayIndex].ghostValue = ghostDay.assignments_done || 0;
          if (activeTab === 'xp') grid[dayIndex].ghostValue = ghostDay.xp || 0;
          if (activeTab === 'qotd') grid[dayIndex].ghostValue = ghostDay.qotd_streak || 0;
        }
      }
    });

    return grid;
  };

  const gridData = generateGrid();
  
  // Calculate max values to scale intensity
  const maxVal = Math.max(...gridData.map(d => d.value), 1);
  const maxGhostVal = Math.max(...gridData.map(d => d.ghostValue), 1);
  const absoluteMax = Math.max(maxVal, maxGhostVal);

  const getIntensityClass = (value, max) => {
    if (value === 0) return 'bg-dark-800 border-dark-700/50';
    const ratio = value / max;
    if (ratio < 0.25) return 'bg-ghost-900 border-ghost-800';
    if (ratio < 0.5) return 'bg-ghost-700 border-ghost-600';
    if (ratio < 0.75) return 'bg-ghost-500 border-ghost-400';
    return 'bg-neon-cyan border-white/50 shadow-[0_0_10px_rgba(0,255,245,0.6)] animate-pulse';
  };

  const getGhostIntensityClass = (value, max) => {
    if (value === 0) return 'bg-transparent border-dark-700/30';
    const ratio = value / max;
    if (ratio < 0.33) return 'bg-dark-700/30 border-dark-600';
    if (ratio < 0.66) return 'bg-dark-600/50 border-dark-500';
    return 'bg-dark-500/80 border-dark-400';
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full">
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="text-4xl font-black text-white tracking-tight mb-2 flex items-center gap-3">
          Activity Heatmap <span className="text-xl opacity-50 font-normal">.</span>
        </h1>
        <p className="text-dark-300">Your historical consistency layered with your ghost's past activity.</p>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-8 bg-dark-900/50 p-1.5 rounded-xl border border-dark-800 w-fit">
        {[
          { id: 'lectures', label: 'Lectures', icon: '📚' },
          { id: 'assignments', label: 'Assignments', icon: '📝' },
          { id: 'xp', label: 'XP Gained', icon: '⚡' },
          { id: 'qotd', label: 'QOTD Streak', icon: '🔥' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center gap-2
              ${activeTab === tab.id 
                ? 'bg-ghost-600 text-white shadow-lg' 
                : 'text-dark-400 hover:text-white hover:bg-dark-800'}`}
          >
            <span>{tab.icon}</span> {tab.label}
          </button>
        ))}
      </motion.div>

      {loading ? (
        <div className="glass-panel p-12 flex justify-center items-center isolate">
          <div className="w-8 h-8 rounded-full border-2 border-dark-700 border-t-neon-cyan animate-spin"></div>
        </div>
      ) : (
        <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8">
          
          <div className="flex flex-col lg:flex-row gap-12">
            {/* You Grid */}
            <div className="flex-1">
              <h3 className="text-sm font-bold text-white tracking-widest uppercase mb-4 flex justify-between items-center bg-dark-950 p-3 flex items-center border border-dark-800 rounded-lg">
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></div> You (Last 90 Days)</span>
                <span className="text-xs font-mono text-dark-400">{gridData.reduce((sum, d) => sum + d.value, 0).toLocaleString()} Total</span>
              </h3>
              
              <div className="grid grid-cols-12 md:grid-cols-15 gap-1.5 p-4 bg-dark-950/50 rounded-xl border border-dark-800 inset-shadow-lg">
                {gridData.map((day, i) => (
                  <div 
                    key={`you-${i}`}
                    title={`${day.date}: ${day.value}`}
                    className={`aspect-square rounded-sm border transition-colors ${getIntensityClass(day.value, absoluteMax)} hover:border-white cursor-crosshair`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Ghost Grid */}
            <div className="flex-1">
              <h3 className="text-sm font-bold text-dark-400 tracking-widest uppercase mb-4 flex justify-between items-center bg-dark-900/30 p-3 flex items-center border border-dark-800 rounded-lg">
                <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-dark-500"></div> Ghost (Shifted -30 Days)</span>
                <span className="text-xs font-mono text-dark-500">{gridData.reduce((sum, d) => sum + d.ghostValue, 0).toLocaleString()} Total</span>
              </h3>
              
              <div className="grid grid-cols-12 md:grid-cols-15 gap-1.5 p-4 bg-dark-950/20 rounded-xl border border-dark-800/50 opacity-80 backdrop-grayscale-[0.5]">
                {gridData.map((day, i) => (
                  <div 
                    key={`ghost-${i}`}
                    title={`${day.date} (Ghost): ${day.ghostValue}`}
                    className={`aspect-square rounded-sm border transition-colors ${getGhostIntensityClass(day.ghostValue, absoluteMax)}`}
                  ></div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex justify-between items-center text-xs text-dark-400 border-t border-dark-800 pt-6">
            <div className="flex items-center gap-3 font-mono">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-sm bg-dark-800"></div>
                <div className="w-3 h-3 rounded-sm bg-ghost-900"></div>
                <div className="w-3 h-3 rounded-sm bg-ghost-700"></div>
                <div className="w-3 h-3 rounded-sm bg-ghost-500"></div>
                <div className="w-3 h-3 rounded-sm bg-neon-cyan"></div>
              </div>
              <span>More</span>
            </div>
            
            <div className="hidden sm:block">
              Daily snapshots synced via Newton MCP.
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Heatmap;
