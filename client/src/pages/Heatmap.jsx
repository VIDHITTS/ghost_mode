import { useState } from 'react';
import { motion } from 'framer-motion';
import { useHistoryData } from '../lib/api';

const Heatmap = () => {
  const { history, loading } = useHistoryData();
  const [activeTab, setActiveTab] = useState('lectures'); 

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 10, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const generateGrid = () => {
    if (!history || history.length === 0) return [];
    
    const grid = Array.from({ length: 90 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (89 - i));
      return { date: d.toISOString().split('T')[0], value: 0, ghostValue: 0 };
    });

    history.forEach(day => {
      const dayIndex = grid.findIndex(g => g.date === day.date);
      if (dayIndex !== -1) {
        let val = 0;
        if (activeTab === 'lectures') val = day.lectures_attended || 0;
        if (activeTab === 'assignments') val = day.assignments_done || 0;
        if (activeTab === 'xp') val = day.xp || 0;
        if (activeTab === 'qotd') val = day.qotd_streak || 0;
        
        grid[dayIndex].value = val;
        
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
  
  const maxVal = Math.max(...gridData.map(d => d.value), 1);
  const maxGhostVal = Math.max(...gridData.map(d => d.ghostValue), 1);
  const absoluteMax = Math.max(maxVal, maxGhostVal);

  const getIntensityClass = (value, max) => {
    if (value === 0) return 'bg-dark-800 border-dark-700/50';
    const ratio = value / max;
    if (ratio < 0.25) return 'bg-primary-900 border-primary-800';
    if (ratio < 0.5) return 'bg-primary-700 border-primary-600';
    if (ratio < 0.75) return 'bg-primary-500 border-primary-400';
    return 'bg-primary-400 border-primary-300 shadow-glow-sm';
  };

  const getGhostIntensityClass = (value, max) => {
    if (value === 0) return 'bg-transparent border-dark-700/30';
    const ratio = value / max;
    if (ratio < 0.33) return 'bg-dark-700 border-dark-600';
    if (ratio < 0.66) return 'bg-dark-600 border-dark-500';
    return 'bg-dark-500 border-dark-400';
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full">
      <motion.div variants={itemVariants} className="mb-6 border-b border-dark-800 pb-5">
        <h1 className="text-2xl font-bold text-white tracking-tight mb-1">Consistency Heatmap</h1>
        <p className="text-dark-400 text-sm">Visualizing 90-day volume vs prior 30-day baseline.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'lectures', label: 'Lectures' },
          { id: 'assignments', label: 'Assignments' },
          { id: 'xp', label: 'XP Gained' },
          { id: 'qotd', label: 'Streak' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors border
              ${activeTab === tab.id 
                ? 'bg-primary-500/10 text-primary-400 border-primary-500/30' 
                : 'bg-dark-900 text-dark-400 border-dark-800 hover:text-white'}`}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {loading ? (
        <div className="glass-panel p-12 flex justify-center items-center">
          <div className="w-6 h-6 rounded-full border-2 border-dark-700 border-t-primary-500 animate-spin"></div>
        </div>
      ) : (
        <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8">
          
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Current */}
            <div className="flex-1">
              <h3 className="text-xs font-semibold text-dark-100 uppercase tracking-widest mb-4 flex justify-between items-center bg-dark-800 p-2.5 rounded border border-dark-700">
                <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div> Current Term (90D)</span>
                <span className="font-mono">{gridData.reduce((sum, d) => sum + d.value, 0).toLocaleString()} Total</span>
              </h3>
              
              <div className="grid grid-cols-12 md:grid-cols-15 gap-1.5">
                {gridData.map((day, i) => (
                  <div 
                    key={`you-${i}`}
                    title={`${day.date}: ${day.value}`}
                    className={`aspect-square rounded-[3px] border transition-colors ${getIntensityClass(day.value, absoluteMax)} hover:border-white cursor-crosshair`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Baseline */}
            <div className="flex-1">
              <h3 className="text-xs font-semibold text-dark-400 uppercase tracking-widest mb-4 flex justify-between items-center bg-dark-900/50 p-2.5 rounded border border-dark-800">
                <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-md bg-dark-500"></div> Prior Baseline (-30D)</span>
                <span className="font-mono">{gridData.reduce((sum, d) => sum + d.ghostValue, 0).toLocaleString()} Total</span>
              </h3>
              
              <div className="grid grid-cols-12 md:grid-cols-15 gap-1.5 opacity-80 backdrop-grayscale-[0.5]">
                {gridData.map((day, i) => (
                  <div 
                    key={`ghost-${i}`}
                    title={`${day.date} (Baseline): ${day.ghostValue}`}
                    className={`aspect-square rounded-[3px] border transition-colors ${getGhostIntensityClass(day.ghostValue, absoluteMax)}`}
                  ></div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex justify-between items-center text-[10px] uppercase font-bold text-dark-400 border-t border-dark-800 pt-5">
            <div className="flex items-center gap-2 font-mono">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-[2px] bg-dark-800"></div>
                <div className="w-3 h-3 rounded-[2px] bg-primary-900"></div>
                <div className="w-3 h-3 rounded-[2px] bg-primary-700"></div>
                <div className="w-3 h-3 rounded-[2px] bg-primary-500"></div>
                <div className="w-3 h-3 rounded-[2px] bg-primary-400"></div>
              </div>
              <span>More</span>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Heatmap;
