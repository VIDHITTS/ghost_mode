import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { forecastQOTD } from '../lib/api';

const fade = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } };
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const MOCK_TITLES = [
  "Valid Parentheses", "Merge Two Sorted Lists", "Maximum Subarray Sum",
  "Reverse Linked List", "Two Sum in Sorted Array", "Longest Substring Without Repeating",
  "Binary Tree Level Order", "Subarray Sum Equals K", "Rotate Array", "Min Stack"
];

const STEPS = [
  "Initializing AI context...",
  "Extracting topic vectors...",
  "Running similarity matrices...",
  "Generating confidence margins...",
  "Validating output...",
];

const Forecast = () => {
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState(null);
  const [step, setStep]             = useState(0);

  const handleForecast = async () => {
    setLoading(true);
    setError(null);
    setStep(0);

    let s = 0;
    const iv = setInterval(() => { s++; setStep(s); if (s >= STEPS.length - 1) clearInterval(iv); }, 600);

    try {
      const data = await forecastQOTD(MOCK_TITLES);
      setTimeout(() => { setResult(data); setLoading(false); }, 3200);
    } catch (err) {
      setError(err.message || 'Forecast failed');
      setLoading(false);
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="max-w-4xl mx-auto space-y-6 pb-12">
      <motion.div variants={fade} className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold text-slate-900">AI Forecaster</h1>
        <p className="text-sm text-slate-500 mt-0.5">LLM-powered topic prediction based on 30-day structural patterns.</p>
      </motion.div>

      {!result && !loading && (
        <motion.div variants={fade} className="card p-12 flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-2xl">∑</div>
          <div className="text-center">
            <p className="text-slate-700 font-medium mb-1">Pattern Analysis</p>
            <p className="text-sm text-slate-400">Analyzes your recent QOTD history to predict upcoming topics.</p>
          </div>
          <button
            onClick={handleForecast}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors shadow-sm"
          >
            Run Analysis
          </button>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </motion.div>
      )}

      {loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-12 flex flex-col items-center gap-6">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 border-2 border-dashed border-blue-300 rounded-full"
            />
            <div className="w-8 h-8 rounded-full bg-blue-600 animate-pulse" />
          </div>
          <div className="h-5 overflow-hidden">
            <AnimatePresence mode="popLayout">
              {STEPS.map((text, i) =>
                i === step && (
                  <motion.p
                    key={text}
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    className="text-xs font-mono text-blue-600 text-center"
                  >
                    $ {text}
                  </motion.p>
                )
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {result && !loading && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-5 md:grid-cols-3">
          <div className="md:col-span-2 card p-7">
            <div className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-2">Predicted Topic</div>
            <div className="text-3xl font-bold text-slate-900 mb-5">{result.prediction}</div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-600 font-mono leading-relaxed mb-6">
              <span className="text-blue-600 font-bold">Analysis: </span>{result.analysis}
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="text-slate-500 uppercase tracking-wide">Confidence</span>
                <span className="text-blue-600">{result.confidence}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-blue-600 rounded-full"
                />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="section-title mb-4 pb-3 border-b border-slate-100">Topic Distribution</div>
            <div className="space-y-3">
              {result.topTopics?.map((topic, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">{topic.topic}</span>
                    <span className="text-slate-400 font-mono">{topic.percentage}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${topic.percentage}%` }}
                      transition={{ duration: 0.7, delay: 0.1 * i }}
                      className={`h-full rounded-full ${i === 0 ? 'bg-blue-600' : 'bg-blue-200'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => { setResult(null); setError(null); }}
              className="mt-6 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold transition-colors"
            >
              Reset
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Forecast;
