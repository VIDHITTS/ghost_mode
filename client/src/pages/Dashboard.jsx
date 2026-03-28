import { useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useGhostData, useHistoryData, forecastQOTD } from '../lib/api';

import RaceTrack from '../components/RaceTrack';
import StatsCard from '../components/StatsCard';

const Dashboard = () => {
  const { data, loading: ghostLoading, error } = useGhostData(30);
  const { history, loading: historyLoading } = useHistoryData();
  
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState(null);

  const handleRunForecast = async () => {
    setForecastLoading(true);
    try {
      const mockTitles = [
        "Valid Parentheses", "Merge Two Sorted Lists", "Maximum Subarray Sum",
        "Reverse Linked List", "Two Sum in Sorted Array", "Longest Substring Without Repeating"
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
    hidden: { y: 10, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  if (ghostLoading || historyLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-8 h-8 rounded-full border-2 border-dark-800 border-t-primary-500 animate-spin"></div>
        <p className="text-dark-500 font-medium text-sm animate-pulse">Syncing data...</p>
      </div>
    );
  }

  const { today, ghost, kills, ghostAge } = data || {};

  // Format history for Recharts AreaChart
  const chartData = history && history.length > 0 ? history.slice(-60).map(day => {
    const total = (day.lectures_attended || 0) + (day.assignments_done || 0) + (day.qotd_streak || 0);
    return {
      date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      activity: total
    };
  }) : Array.from({length: 60}).map((_, i) => ({
    date: `Day ${i}`, activity: Math.floor(Math.random() * 5)
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-900 border border-dark-700/50 rounded-lg p-3 shadow-xl">
          <p className="text-dark-400 text-xs mb-1">{label}</p>
          <p className="text-white font-medium text-sm flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-primary-500"></div>
             {payload[0].value} points
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6 pb-12">
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between border-b border-dark-800/60 pb-5 pt-2">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Overview</h1>
          <p className="text-dark-400 text-sm mt-1">
            Analyzing current trajectory vs baseline from {ghostAge} days ago.
          </p>
        </div>
        <div className="mt-4 md:mt-0 px-3 py-1.5 rounded-md bg-success/10 border border-success/20 flex items-center gap-2 w-fit">
           <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
           <span className="text-success text-xs font-semibold">Live Sync</span>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="Lectures" value={today?.lectures?.attended || 0} max={today?.lectures?.total} ghostValue={ghost?.lectures_attended || 0} />
        <StatsCard label="Assignments" value={today?.assignments?.done || 0} max={today?.assignments?.total} ghostValue={ghost?.assignments_done || 0} />
        <StatsCard label="Experience (XP)" value={today?.xp || 0} ghostValue={ghost?.xp || 0} />
        <StatsCard label="QOTD Streak" value={today?.qotdStreak || 0} ghostValue={ghost?.qotd_streak || 0} />
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Analytics Main (Race Track -> Bar charts) */}
        <div className="lg:col-span-2 glass-panel p-6 flex flex-col bg-dark-900">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-semibold text-white">Performance Metrics</h2>
          </div>
          <div className="flex flex-col gap-2 justify-center flex-1">
            <RaceTrack label="Lectures" youValue={today?.lectures?.attended || 0} ghostValue={ghost?.lectures_attended || 0} max={today?.lectures?.total || 100} />
            <RaceTrack label="Assignments" youValue={today?.assignments?.done || 0} ghostValue={ghost?.assignments_done || 0} max={today?.assignments?.total || 50} />
            <RaceTrack label="XP Earned" youValue={today?.xp || 0} ghostValue={ghost?.xp || 0} max={Math.max(today?.xp || 1000, ghost?.xp || 1000) * 1.2} />
          </div>
        </div>

        {/* Forecaster */}
        <div className="glass-panel p-6 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-primary-900/20 to-transparent pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>
          
          <div className="relative z-10">
            <h2 className="text-sm font-semibold text-white mb-1">AI Forecaster</h2>
            <p className="text-xs text-dark-400 mb-6">Predict upcoming QOTD topics.</p>
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            {forecastLoading ? (
               <div className="flex-1 flex flex-col items-center justify-center py-8">
                 <div className="w-6 h-6 border-2 border-dark-700 border-t-primary-500 rounded-full animate-spin mb-3"></div>
               </div>
            ) : forecastResult ? (
               <motion.div initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} className="flex-1 flex flex-col justify-center">
                 <div className="text-2xl font-bold text-white mb-4">{forecastResult.prediction}</div>
                 
                 <div className="space-y-4">
                   <div>
                     <div className="flex justify-between text-xs mb-1">
                       <span className="text-dark-300 font-medium">Confidence</span>
                       <span className="text-primary-400 font-mono">{forecastResult.confidence}%</span>
                     </div>
                     <div className="w-full h-1.5 bg-dark-800 rounded-full overflow-hidden">
                       <div className="h-full bg-primary-500 rounded-full" style={{width: `${forecastResult.confidence}%`}}></div>
                     </div>
                   </div>
                   <div className="text-[11px] text-dark-400 bg-dark-800/50 p-3 rounded-lg border border-dark-700/50 leading-relaxed">
                     {forecastResult.analysis}
                   </div>
                 </div>
                 
                 <button onClick={() => setForecastResult(null)} className="mt-6 text-xs text-dark-500 hover:text-white transition-colors self-start font-medium">↺ Run again</button>
               </motion.div>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center py-6">
                 <button onClick={handleRunForecast} className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-sm font-semibold transition-all shadow-glow-sm">
                   Analyze Patterns
                 </button>
               </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Row 3: Activity Chart */}
      <motion.div variants={itemVariants} className="glass-panel p-6 bg-dark-900 border-dark-800">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-semibold text-white">Activity Pulse (60 Days)</h2>
          <div className="text-xs font-mono px-2 py-1 bg-dark-800 text-dark-300 rounded">
            {chartData.reduce((a, b) => a + b.activity, 0)} Total
          </div>
        </div>
        
        <div className="h-[220px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} minTickGap={30} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#334155', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Area type="monotone" dataKey="activity" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorActivity)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
