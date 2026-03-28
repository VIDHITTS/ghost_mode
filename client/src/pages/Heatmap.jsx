import { useState } from 'react';
import { motion } from 'framer-motion';
import { useHistoryData } from '../lib/api';

const fade = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } };
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const Heatmap = () => {
  const { history, loading } = useHistoryData();
  const [activeTab, setActiveTab] = useState('lectures');

  const tabs = [
    { id: 'lectures',    label: 'Lectures' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'xp',         label: 'XP' },
    { id: 'qotd',       label: 'Streak' },
  ];

  const generateGrid = () => {
    const grid = Array.from({ length: 90 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (89 - i));
      return { date: d.toISOString().split('T')[0], value: 0, ghostValue: 0 };
    });

    (history || []).forEach(day => {
      const idx = grid.findIndex(g => g.date === day.date);
      if (idx === -1) return;
      const val =
        activeTab === 'lectures'    ? day.lectures_attended || 0 :
        activeTab === 'assignments' ? day.assignments_done  || 0 :
        activeTab === 'xp'         ? day.xp                || 0 :
                                     day.qotd_streak        || 0;
      grid[idx].value = val;
    });

    return grid;
  };

  const gridData = generateGrid();
  const absMax = Math.max(...gridData.map(d => d.value), 1);

  const cellColor = (value) => {
    if (value === 0) return 'bg-slate-100 border-slate-200';
    const r = value / absMax;
    if (r < 0.25) return 'bg-blue-100 border-blue-200';
    if (r < 0.5)  return 'bg-blue-300 border-blue-400';
    if (r < 0.75) return 'bg-blue-500 border-blue-600';
    return 'bg-blue-700 border-blue-800';
  };

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6 pb-12">
      <motion.div variants={fade} className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold text-slate-900">Consistency Heatmap</h1>
        <p className="text-sm text-slate-500 mt-0.5">90-day activity grid — hover a cell to see the value.</p>
      </motion.div>

      <motion.div variants={fade} className="flex flex-wrap gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-500 border-slate-200 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </motion.div>

      {loading ? (
        <div className="card p-12 flex justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
        </div>
      ) : (
        <motion.div variants={fade} className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="section-title">Last 90 Days</span>
            <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              {gridData.reduce((s, d) => s + d.value, 0).toLocaleString()} total
            </span>
          </div>

          <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
            {gridData.map((day, i) => (
              <div
                key={i}
                title={`${day.date}: ${day.value}`}
                className={`aspect-square rounded-[3px] border cursor-crosshair transition-colors hover:ring-2 hover:ring-blue-400 hover:ring-offset-1 ${cellColor(day.value)}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-400">Less</span>
            {['bg-slate-100', 'bg-blue-100', 'bg-blue-300', 'bg-blue-500', 'bg-blue-700'].map((c, i) => (
              <div key={i} className={`w-3 h-3 rounded-[2px] ${c}`} />
            ))}
            <span className="text-xs text-slate-400">More</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Heatmap;
