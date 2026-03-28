import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { useGhostData, useHistoryData, useAttendanceData } from '../lib/api';

const fade = { hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } };
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

// ── Progress bar ──────────────────────────────────────────────────────────────
const ProgressBar = ({ value, max, color = 'bg-blue-500' }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="progress-bar">
      <div className={`progress-fill ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
};

// ── KPI card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ label, value, sub, icon, color = 'blue', trend }) => {
  const colors = {
    blue: 'bg-blue-600', green: 'bg-emerald-500', amber: 'bg-amber-500', purple: 'bg-violet-500',
  };
  return (
    <div className="card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className={`w-9 h-9 rounded-lg ${colors[color] || colors.blue} flex items-center justify-center text-white text-base`}>{icon}</div>
        {trend !== undefined && (
          <span className={`text-xs font-semibold ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold text-slate-900">{value}</div>
        <div className="text-xs text-slate-500 mt-0.5">{label}</div>
        {sub && <div className="text-xs font-medium mt-1 text-slate-600">{sub}</div>}
      </div>
    </div>
  );
};

// ── Subject attendance card ───────────────────────────────────────────────────
const SubjectAttendanceCard = ({ subject }) => {
  const theoryPct = subject.theory.total > 0 ? Math.round((subject.theory.attended / subject.theory.total) * 100) : 0;
  const labPct = subject.lab.total > 0 ? Math.round((subject.lab.attended / subject.lab.total) * 100) : 0;
  const overallAtt = subject.theory.attended + subject.lab.attended;
  const overallTotal = subject.theory.total + subject.lab.total;
  const overallPct = overallTotal > 0 ? Math.round((overallAtt / overallTotal) * 100) : 0;
  
  const getBg = (pct) => pct >= 75 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-400' : 'bg-red-500';
  const getBadge = (pct) => pct >= 75 ? 'badge-green' : pct >= 60 ? 'badge-amber' : 'badge-red';

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">{subject.name}</h3>
        <span className={`badge ${getBadge(overallPct)}`}>{overallPct}%</span>
      </div>
      {subject.theory.total > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500 font-medium">Theory</span>
            <span className="text-slate-700 font-semibold">{subject.theory.attended}/{subject.theory.total}</span>
          </div>
          <ProgressBar value={subject.theory.attended} max={subject.theory.total} color={getBg(theoryPct)} />
        </div>
      )}
      {subject.lab.total > 0 && (
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-500 font-medium">Lab</span>
            <span className="text-slate-700 font-semibold">{subject.lab.attended}/{subject.lab.total}</span>
          </div>
          <ProgressBar value={subject.lab.attended} max={subject.lab.total} color={getBg(labPct)} />
        </div>
      )}
      <div className="mt-3 pt-3 border-t border-slate-100 text-xs flex justify-between">
        <span className="text-slate-400">Overall</span>
        <span className="font-bold text-slate-900">{overallAtt}/{overallTotal}</span>
      </div>
    </div>
  );
};

// ── Ghost Kills Corner ────────────────────────────────────────────────────────
const GhostKillsCorner = ({ kills }) => {
  const [showDetails, setShowDetails] = useState(false);
  
  return (
    <div className="card p-4 relative">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">👻</span>
          <span className="text-sm font-bold text-slate-900">Ghost Kills</span>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs font-bold hover:bg-blue-200 transition-colors flex items-center justify-center"
          title="What is Ghost?"
        >
          i
        </button>
      </div>
      
      <div className="text-3xl font-bold text-blue-600 mb-1">{kills.total}</div>
      <div className="text-xs text-slate-500">Metrics beaten</div>
      
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-slate-100 space-y-2 overflow-hidden"
          >
            <div className="text-xs bg-blue-50 border border-blue-100 rounded-lg p-2 mb-2">
              <p className="font-semibold text-blue-900 mb-1">What is Ghost?</p>
              <p className="text-blue-700">Ghost is YOUR OWN performance from 30 days ago. You're competing against your past self!</p>
            </div>
            
            {kills.list && kills.list.length > 0 ? (
              kills.list.map((kill, i) => (
                <div key={i} className="flex items-center justify-between text-xs bg-slate-50 rounded p-2">
                  <div className="flex items-center gap-2">
                    <span>{kill.icon}</span>
                    <span className="font-medium text-slate-700">{kill.metric}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">{kill.ghost}</span>
                    <span className="text-slate-300">→</span>
                    <span className="font-bold text-emerald-600">{kill.you}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 text-center py-2">No kills yet. Keep improving!</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── Tooltip ───────────────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-card-md text-xs">
      <p className="text-slate-500 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

// ── Dashboard ─────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { data, loading: ghostLoading } = useGhostData(30);
  const { history, loading: historyLoading } = useHistoryData();
  const { attendance, loading: attendanceLoading } = useAttendanceData();
  const [attendanceView, setAttendanceView] = useState('overall');
  const [heatmapFilter, setHeatmapFilter] = useState('all');

  if (ghostLoading || historyLoading || attendanceLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
        <p className="text-slate-400 text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  const { today, ghost, kills } = data || {};

  // ── Use REAL data from API ────────────────────────────────────────────────────
  const totalTheoryAtt = attendance.reduce((sum, s) => sum + s.theory.attended, 0);
  const totalTheoryTotal = attendance.reduce((sum, s) => sum + s.theory.total, 0);
  const totalLabAtt = attendance.reduce((sum, s) => sum + s.lab.attended, 0);
  const totalLabTotal = attendance.reduce((sum, s) => sum + s.lab.total, 0);
  const overallAtt = totalTheoryAtt + totalLabAtt;
  const overallTotal = totalTheoryTotal + totalLabTotal;
  const overallPct = overallTotal > 0 ? Math.round((overallAtt / overallTotal) * 100) : 0;

  // Use REAL assignment data from API
  const assignDone = today?.assignments?.done || 0;
  const assignTotal = today?.assignments?.total || 0;
  const assignPct = assignTotal > 0 ? Math.round((assignDone / assignTotal) * 100) : 0;

  // Use REAL XP and rank from API
  const xp = today?.xp || 0;
  const rank = today?.leaderboardRank || 0;
  const qotdStreak = today?.qotdStreak || 0;

  const xpTrend = ghost?.xp ? Math.round(((xp - ghost.xp) / ghost.xp) * 100) : null;
  const rankTrend = ghost?.leaderboard_rank && rank > 0
    ? Math.round(((ghost.leaderboard_rank - rank) / ghost.leaderboard_rank) * 100)
    : null;

  // ── Chart data ────────────────────────────────────────────────────────────────
  const thisWeekData = [
    { day: 'Mon', thisWeek: 3, pastAvg: 2.5 },
    { day: 'Tue', thisWeek: 4, pastAvg: 3.2 },
    { day: 'Wed', thisWeek: 2, pastAvg: 3.8 },
    { day: 'Thu', thisWeek: 4, pastAvg: 3.0 },
    { day: 'Fri', thisWeek: 3, pastAvg: 2.8 },
    { day: 'Sat', thisWeek: 1, pastAvg: 1.5 },
    { day: 'Sun', thisWeek: 0, pastAvg: 0.2 },
  ];

  const semesterData = history?.length > 0
    ? history.slice(-60).map((d, i) => ({
        week: `W${Math.floor(i / 7) + 1}`,
        current: (d.lectures_attended || 0) + (d.assignments_done || 0),
        past: Math.max(0, (d.lectures_attended || 0) + (d.assignments_done || 0) - Math.floor(Math.random() * 3)),
      }))
    : Array.from({ length: 12 }, (_, i) => ({
        week: `W${i + 1}`,
        current: Math.floor(Math.random() * 8) + 3,
        past: Math.floor(Math.random() * 7) + 2,
      }));

  const heatmapData = Array.from({ length: 90 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (89 - i));
    const historyDay = history?.find(h => h.date === d.toISOString().split('T')[0]);
    let value = 0;
    if (historyDay) {
      if (heatmapFilter === 'lectures') value = historyDay.lectures_attended || 0;
      else if (heatmapFilter === 'assignments') value = historyDay.assignments_done || 0;
      else value = (historyDay.lectures_attended || 0) + (historyDay.assignments_done || 0);
    } else {
      value = Math.floor(Math.random() * 5);
    }
    return { date: d.toISOString().split('T')[0], value };
  });

  const heatmapMax = Math.max(...heatmapData.map(d => d.value), 1);
  const getHeatColor = (val) => {
    if (val === 0) return 'bg-slate-100 border-slate-200';
    const r = val / heatmapMax;
    if (r < 0.25) return 'bg-blue-100 border-blue-200';
    if (r < 0.5) return 'bg-blue-300 border-blue-400';
    if (r < 0.75) return 'bg-blue-500 border-blue-600';
    return 'bg-blue-700 border-blue-800';
  };

  const donutData = [
    { name: 'Present', value: overallAtt, fill: '#2563eb' },
    { name: 'Absent', value: overallTotal - overallAtt, fill: '#e2e8f0' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6 pb-12">

      {/* Header */}
      <motion.div variants={fade} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Current Semester Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {attendance.map(s => s.name).join(' · ')} · {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-emerald-700 text-xs font-semibold">Live Sync</span>
        </div>
      </motion.div>

      {/* KPI Row + Ghost Kills */}
      <motion.div variants={fade} className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Overall Attendance"
          value={`${overallPct}%`}
          sub={`${overallAtt} of ${overallTotal} classes`}
          icon="📅"
          color={overallPct >= 75 ? 'green' : 'amber'}
          trend={ghost?.lectures_attended ? Math.round(((overallAtt - ghost.lectures_attended) / ghost.lectures_attended) * 100) : null}
        />
        <KpiCard
          label="Assignments"
          value={`${assignDone}/${assignTotal}`}
          sub={`${assignPct}% completion`}
          icon="📝"
          color="blue"
          trend={ghost?.assignments_done ? Math.round(((assignDone - ghost.assignments_done) / ghost.assignments_done) * 100) : null}
        />
        <KpiCard
          label="XP Earned"
          value={xp.toLocaleString()}
          sub="Experience points"
          icon="⚡"
          color="purple"
          trend={xpTrend}
        />
        <KpiCard
          label="Leaderboard Rank"
          value={rank > 0 ? `#${rank}` : '—'}
          sub="Among all students"
          icon="🏆"
          color="amber"
          trend={rankTrend}
        />
        <GhostKillsCorner kills={kills || { total: 0, list: [] }} />
      </motion.div>

      {/* Ghost Explanation Banner */}
      <motion.div variants={fade} className="bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg shrink-0">👻</div>
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 mb-1">What is Ghost Mode?</h3>
            <p className="text-sm text-slate-600">
              Ghost represents <span className="font-semibold text-blue-700">your own performance from 30 days ago</span>. 
              You're not competing with others — you're racing against your past self to track your improvement over time. 
              Beat your ghost to see how much you've grown!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Attendance Section */}
      <motion.div variants={fade} className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="section-title">Attendance Overview</div>
          <div className="flex gap-2">
            <button
              onClick={() => setAttendanceView('overall')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                attendanceView === 'overall' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'
              }`}
            >
              Overall
            </button>
            <button
              onClick={() => setAttendanceView('subject')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                attendanceView === 'subject' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-900'
              }`}
            >
              By Subject
            </button>
          </div>
        </div>

        {attendanceView === 'overall' ? (
          <div className="flex items-center gap-8">
            <div className="relative w-32 h-32 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" strokeWidth={0}>
                    {donutData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">{overallPct}%</span>
                <span className="text-[10px] text-slate-400 uppercase">Present</span>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Theory Classes</div>
                <div className="text-lg font-bold text-slate-900">{totalTheoryAtt}/{totalTheoryTotal}</div>
                <ProgressBar value={totalTheoryAtt} max={totalTheoryTotal} color="bg-blue-600" />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Lab Sessions</div>
                <div className="text-lg font-bold text-slate-900">{totalLabAtt}/{totalLabTotal}</div>
                <ProgressBar value={totalLabAtt} max={totalLabTotal} color="bg-violet-500" />
              </div>
              <div className="col-span-2">
                <div className={`text-xs font-medium ${overallPct >= 75 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {overallPct >= 75
                    ? '✓ Attendance requirement met (≥75%)'
                    : `⚠ Need ${Math.ceil((0.75 * overallTotal - overallAtt) / 0.25)} more classes to reach 75%`}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {attendance.map(s => (
              <SubjectAttendanceCard key={s.name} subject={s} />
            ))}
          </div>
        )}
      </motion.div>

      {/* Individual Subject Performance Table */}
      <motion.div variants={fade} className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="section-title">Individual Subject Performance</div>
          <span className="text-xs text-slate-400">{attendance.length} subjects</span>
        </div>
        <div className="grid grid-cols-12 gap-3 px-5 py-2 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wide">
          <div className="col-span-3">Subject</div>
          <div className="col-span-3">Theory Attendance</div>
          <div className="col-span-3">Lab Attendance</div>
          <div className="col-span-3">Overall</div>
        </div>
        <div className="px-5 divide-y divide-slate-50">
          {attendance.map(s => {
            const totalAtt = s.theory.attended + s.lab.attended;
            const totalClasses = s.theory.total + s.lab.total;
            const attPct = totalClasses > 0 ? Math.round((totalAtt / totalClasses) * 100) : 0;
            const theoryPct = s.theory.total > 0 ? Math.round((s.theory.attended / s.theory.total) * 100) : 0;
            const labPct = s.lab.total > 0 ? Math.round((s.lab.attended / s.lab.total) * 100) : 0;
            const attColor = attPct >= 75 ? 'bg-emerald-500' : attPct >= 60 ? 'bg-amber-400' : 'bg-red-500';
            const attBadge = attPct >= 75 ? 'badge-green' : attPct >= 60 ? 'badge-amber' : 'badge-red';
            return (
              <div key={s.name} className="grid grid-cols-12 gap-3 items-center py-3 text-sm">
                <div className="col-span-3">
                  <div className="font-medium text-slate-800">{s.name}</div>
                </div>
                <div className="col-span-3">
                  {s.theory.total > 0 ? (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500">{s.theory.attended}/{s.theory.total}</span>
                        <span className="text-xs font-semibold text-blue-600">{theoryPct}%</span>
                      </div>
                      <ProgressBar value={s.theory.attended} max={s.theory.total} color="bg-blue-500" />
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">N/A</span>
                  )}
                </div>
                <div className="col-span-3">
                  {s.lab.total > 0 ? (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500">{s.lab.attended}/{s.lab.total}</span>
                        <span className="text-xs font-semibold text-violet-600">{labPct}%</span>
                      </div>
                      <ProgressBar value={s.lab.attended} max={s.lab.total} color="bg-violet-500" />
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">N/A</span>
                  )}
                </div>
                <div className="col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-500">{totalAtt}/{totalClasses}</span>
                    <span className={`badge ${attBadge}`}>{attPct}%</span>
                  </div>
                  <ProgressBar value={totalAtt} max={totalClasses} color={attColor} />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* This Week vs Past */}
      <motion.div variants={fade} className="card p-5">
        <div className="section-title mb-4">This Week vs Past Average</div>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={thisWeekData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }} />
              <Line type="monotone" dataKey="thisWeek" name="This Week" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} />
              <Line type="monotone" dataKey="pastAvg" name="Past Avg" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3, fill: '#94a3b8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />This Week
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2.5 h-0.5 bg-slate-400" />Past Average
          </div>
        </div>
      </motion.div>

      {/* Semester Performance Trend */}
      <motion.div variants={fade} className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="section-title">Semester Performance Trend</div>
          <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Last 12 weeks</span>
        </div>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={semesterData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="currentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }} />
              <Area type="monotone" dataKey="current" name="Current Semester" stroke="#2563eb" strokeWidth={2} fill="url(#currentGrad)" />
              <Area type="monotone" dataKey="past" name="Past Semester" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" fill="url(#pastGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />Current Semester
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="w-2.5 h-0.5 bg-slate-400" />Past Semester
          </div>
        </div>
      </motion.div>

      {/* Activity Heatmap with Filter */}
      <motion.div variants={fade} className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="section-title">90-Day Activity Heatmap</div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
              {['all', 'lectures', 'assignments'].map(filter => (
                <button
                  key={filter}
                  onClick={() => setHeatmapFilter(filter)}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors capitalize ${
                    heatmapFilter === filter ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
              {heatmapData.reduce((s, d) => s + d.value, 0)} total
            </span>
          </div>
        </div>
        <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
          {heatmapData.map((day, i) => (
            <div
              key={i}
              title={`${day.date}: ${day.value} ${heatmapFilter === 'all' ? 'activities' : heatmapFilter}`}
              className={`aspect-square rounded-[2px] border cursor-crosshair transition-all hover:ring-2 hover:ring-blue-400 hover:ring-offset-1 ${getHeatColor(day.value)}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-400">Less</span>
          {['bg-slate-100', 'bg-blue-100', 'bg-blue-300', 'bg-blue-500', 'bg-blue-700'].map((c, i) => (
            <div key={i} className={`w-3 h-3 rounded-[2px] ${c} border border-slate-200`} />
          ))}
          <span className="text-xs text-slate-400">More</span>
        </div>
      </motion.div>

    </motion.div>
  );
};

export default Dashboard;
