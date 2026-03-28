import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { forecastQOTD } from '../lib/api';

const Forecast = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);

  const mockTitles = [
    "Valid Parentheses", "Merge Two Sorted Lists", "Maximum Subarray Sum",
    "Reverse Linked List", "Two Sum in Sorted Array", "Longest Substring Without Repeating",
    "Binary Tree Level Order", "Subarray Sum Equals K", "Rotate Array", "Min Stack"
  ];

  const handleForecast = async () => {
    setLoading(true);
    setError(null);
    setIsSimulating(true);
    
    const steps = [
      "Initializing AI context...",
      "Extracting topic vectors...",
      "Running similarity matrices...",
      "Generating confidence margins...",
      "Validating output..."
    ];
    
    let stepIndex = 0;
    const interval = setInterval(() => {
      setSimulationStep(stepIndex);
      stepIndex++;
      if (stepIndex >= steps.length) clearInterval(interval);
    }, 600);

    try {
      const forecastData = await forecastQOTD(mockTitles);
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
    hidden: { y: 10, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-4xl mx-auto">
      <motion.div variants={itemVariants} className="mb-6 border-b border-dark-800 pb-5">
        <h1 className="text-2xl font-bold text-white tracking-tight mb-1">Algorithmic Forecaster</h1>
        <p className="text-dark-400 text-sm">LLM-powered topic prediction based on 30-day structural patterns.</p>
      </motion.div>

      {!result && !isSimulating && (
        <motion.div variants={itemVariants} className="glass-panel p-10 flex flex-col items-center justify-center bg-dark-900 border-dark-800">
          <div className="w-16 h-16 rounded-full bg-dark-800 border-2 border-dark-700 flex items-center justify-center text-xl mb-6 shadow-glow-sm">
             <span className="text-primary-500">∑</span>
          </div>
          <button 
            onClick={handleForecast}
            className="px-6 py-2.5 bg-primary-600 hover:bg-primary-500 active:bg-primary-700 rounded-md font-semibold text-sm text-white transition-all shadow-md"
          >
            Initiate Pattern Analysis
          </button>
        </motion.div>
      )}

      {isSimulating && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-panel p-10 flex flex-col items-center justify-center bg-primary-950/20 border-primary-900"
        >
          <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-2 border-dashed border-primary-500/50 rounded-full"
            ></motion.div>
            <div className="w-8 h-8 rounded-full bg-primary-600 animate-pulse"></div>
          </div>
          
          <div className="h-6 overflow-hidden w-full flex justify-center text-xs">
            <AnimatePresence mode="popLayout">
              {[
                "Initializing AI context...",
                "Extracting topic vectors...",
                "Running similarity matrices...",
                "Generating confidence margins...",
                "Validating output..."
              ].map((text, i) => (
                i === simulationStep && (
                  <motion.div
                    key={text}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    className="font-mono text-primary-400 tracking-wide"
                  >
                    $ {text}
                  </motion.div>
                )
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {result && !isSimulating && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 glass-panel p-8 bg-dark-900">
            <div className="text-[10px] font-bold tracking-widest text-primary-500 uppercase mb-3">Predicted Architecture</div>
            <div className="text-4xl font-bold text-white mb-6 tracking-tight">
              {result.prediction}
            </div>
            
            <div className="p-4 bg-dark-950/50 rounded-lg text-dark-300 border border-dark-800 text-xs font-mono leading-relaxed mb-8">
              <span className="text-primary-400 font-bold">Model Output: </span>
              {result.analysis}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-2">
                  <span className="text-dark-400">P-Value (Confidence)</span>
                  <span className="text-primary-400">{result.confidence}%</span>
                </div>
                <div className="h-2 w-full bg-dark-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }} 
                    animate={{ width: `${result.confidence}%` }} 
                    transition={{ duration: 1 }}
                    className="h-full bg-primary-500"
                  ></motion.div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 bg-dark-900 border-dark-800">
            <h3 className="text-xs font-bold tracking-widest text-dark-100 uppercase mb-5 pb-3 border-b border-dark-800">Distribution</h3>
            <div className="space-y-4">
              {result.topTopics && result.topTopics.map((topic, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-end">
                    <span className="text-xs text-dark-200 font-medium">{topic.topic}</span>
                    <span className="font-mono text-[10px] text-dark-400">{topic.percentage}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-dark-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${topic.percentage}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + (index * 0.1) }}
                      className={`h-full ${index === 0 ? 'bg-primary-500' : 'bg-dark-600'}`}
                    ></motion.div>
                  </div>
                </div>
              ))}
            </div>
            
            <button 
              onClick={() => {setResult(null); setError(null);}}
              className="mt-8 w-full py-2 bg-dark-800 hover:bg-dark-700 text-dark-300 rounded text-xs font-semibold transition-colors"
            >
              Reset Session
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Forecast;
