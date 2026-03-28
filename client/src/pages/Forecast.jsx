import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { forecastQOTD } from '../lib/api';

const Forecast = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);

  // Hardcoded mock titles (in reality, these would be fetched from Newton MCP `get_qotd_history`)
  const mockTitles = [
    "Valid Parentheses",
    "Merge Two Sorted Lists",
    "Maximum Subarray Sum",
    "Reverse Linked List",
    "Two Sum in Sorted Array",
    "Longest Substring Without Repeating",
    "Binary Tree Level Order",
    "Subarray Sum Equals K",
    "Rotate Array",
    "Min Stack"
  ];

  const handleForecast = async () => {
    setLoading(true);
    setError(null);
    setIsSimulating(true);
    
    // Typing simulation effect
    const steps = [
      "Connecting to Newton MCP...",
      "Extracting past 30 days QOTD history...",
      "Analyzing algorithm patterns...",
      "Running topic frequency matrix...",
      "Generating confidence scores..."
    ];
    
    let stepIndex = 0;
    const interval = setInterval(() => {
      setSimulationStep(stepIndex);
      stepIndex++;
      if (stepIndex >= steps.length) clearInterval(interval);
    }, 600);

    try {
      const forecastData = await forecastQOTD(mockTitles);
      
      // Artificial delay to finish animation
      setTimeout(() => {
        setIsSimulating(false);
        setResult(forecastData);
        setLoading(false);
      }, 3500);
      
    } catch (err) {
      setError(err.message || 'Failed to generate forecast');
      setIsSimulating(false);
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-4xl mx-auto">
      <motion.div variants={itemVariants} className="text-center mb-10">
        <h1 className="text-4xl font-black text-white tracking-tight mb-4 flex items-center justify-center gap-3">
          <span className="text-shadow-[0_0_20px_rgba(191,0,255,0.7)] text-neon-purple">AI</span> QOTD Forecaster <span className="text-xl opacity-50 font-normal">.</span>
        </h1>
        <p className="text-dark-300 max-w-xl mx-auto">
          Analyzes your past Question of the Day patterns to predict tomorrow's topic, giving you an edge to study beforehand.
        </p>
      </motion.div>

      {!result && !isSimulating && (
        <motion.div variants={itemVariants} className="glass-panel p-10 flex flex-col items-center justify-center border-neon-purple/20 bg-dark-900/70">
          <div className="w-24 h-24 rounded-full bg-dark-800 border-2 border-dark-700 flex items-center justify-center text-4xl mb-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            🔮
          </div>
          <button 
            onClick={handleForecast}
            className="px-8 py-4 bg-gradient-to-r from-neon-purple to-ghost-600 rounded-xl font-bold text-white tracking-widest uppercase hover:shadow-[0_0_30px_rgba(191,0,255,0.6)] transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            Generate Prediction
          </button>
          <div className="mt-6 text-sm font-mono text-dark-400">
            Powered by Groq + Newton MCP Data
          </div>
        </motion.div>
      )}

      {isSimulating && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-12 flex flex-col items-center justify-center border-neon-cyan/50 bg-dark-900 shadow-[0_0_50px_rgba(0,255,245,0.1)]"
        >
          <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
            <motion.div 
              animate={{ rotate: 360, scale: [1, 1.1, 1] }} 
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-4 border-dashed border-neon-cyan/30 rounded-full"
            ></motion.div>
            <motion.div 
              animate={{ rotate: -360, scale: [1, 1.2, 1] }} 
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 border-2 border-neon-purple/50 rounded-full"
            ></motion.div>
            <div className="text-4xl animate-pulse">🧠</div>
          </div>
          
          <div className="h-6 overflow-hidden w-full flex justify-center">
            <AnimatePresence mode="popLayout">
              {[
                "Connecting to Newton MCP...",
                "Extracting past 30 days QOTD history...",
                "Analyzing algorithm patterns...",
                "Running topic frequency matrix...",
                "Generating confidence scores..."
              ].map((text, i) => (
                i === simulationStep && (
                  <motion.div
                    key={text}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="font-mono text-neon-cyan tracking-wider text-sm"
                  >
                    > {text}
                  </motion.div>
                )
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {result && !isSimulating && (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 md:grid-cols-3"
        >
          <div className="md:col-span-2 glass-panel p-8 md:p-10 border-neon-cyan/40 bg-gradient-to-br from-dark-900 to-dark-950 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-neon-cyan/10 rounded-full blur-[80px] pointer-events-none"></div>
            
            <div className="text-sm font-bold tracking-widest text-neon-cyan uppercase mb-2">Primary Prediction</div>
            <div className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tight drop-shadow-lg">
              {result.prediction}
            </div>
            
            <div className="p-4 bg-dark-950/80 border border-dark-800 rounded-lg text-dark-200 leading-relaxed mb-8 font-mono text-sm">
              <span className="text-neon-purple">&gt; ANALYSIS_REPORT: </span>
              {result.analysis}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                  <span className="text-dark-300">Confidence Score</span>
                  <span className="text-neon-cyan">{result.confidence}%</span>
                </div>
                <div className="h-3 w-full bg-dark-800 rounded-full overflow-hidden border border-dark-700">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${result.confidence}%` }} 
                    transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-neon-purple to-neon-cyan shadow-[0_0_10px_rgba(0,255,245,0.8)]"
                  ></motion.div>
                </div>
              </div>
              <div className="w-14 h-14 rounded-xl bg-dark-800 flex flex-col items-center justify-center border border-dark-700 flex-shrink-0">
                <span className="text-[10px] text-dark-400 font-bold">LVL</span>
                <span className="text-lg font-black text-white">
                  {result.confidence > 80 ? 'S' : result.confidence > 60 ? 'A' : 'B'}
                </span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 bg-dark-900/60 border-dark-800">
            <h3 className="text-sm font-bold tracking-widest text-dark-400 uppercase mb-6 pb-4 border-b border-dark-800">Runner Ups</h3>
            <div className="space-y-4">
              {result.topTopics && result.topTopics.slice(1).map((topic, index) => (
                <div key={index} className="flex flex-col gap-1">
                  <div className="flex justify-between items-end">
                    <span className="text-white font-medium">{topic.topic}</span>
                    <span className="font-mono text-xs text-dark-400">{topic.percentage}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-dark-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${topic.percentage}%` }}
                      transition={{ duration: 1, delay: 0.8 + (index * 0.2) }}
                      className="h-full bg-ghost-600"
                    ></motion.div>
                  </div>
                </div>
              ))}
            </div>
            
            <button 
              onClick={() => {setResult(null); setError(null);}}
              className="mt-8 w-full py-3 bg-dark-800 hover:bg-dark-700 text-dark-200 border border-dark-700 rounded-lg text-sm font-bold tracking-wider uppercase transition-colors"
            >
              Reset Scanner
            </button>
          </div>
        </motion.div>
      )}

      {error && (
        <div className="glass-panel p-6 border-neon-pink/50 text-center text-neon-pink">
          <p className="font-mono">{error}</p>
        </div>
      )}
    </motion.div>
  );
};

export default Forecast;
