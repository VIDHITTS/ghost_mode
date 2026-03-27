import { Router } from "express";
import { getLiveStats } from "../lib/newton.js";
import { getGhostSnapshot, getAllSnapshots } from "../lib/db.js";

const router = Router();

// GET /api/ghost — returns today's live stats + ghost (30 days ago) from Supabase
router.get("/", async (req, res) => {
  try {
    const daysAgo = parseInt(req.query.days) || 30;

    // Fetch both in parallel
    const [liveResult, ghostResult] = await Promise.allSettled([
      getLiveStats(),
      getGhostSnapshot(daysAgo),
    ]);

    const today =
      liveResult.status === "fulfilled" ? liveResult.value : getMockToday();
    const ghost =
      ghostResult.status === "fulfilled" ? ghostResult.value.data : null;

    // Calculate ghost kills (metrics where you're beating the ghost)
    const kills = calculateKills(today, ghost);

    res.json({
      success: true,
      data: {
        today: normalizeToday(today),
        ghost: ghost || getMockGhost(),
        kills,
        ghostAge: daysAgo,
        ghostAvailable: !!ghost,
      },
    });
  } catch (error) {
    console.error("Ghost API error:", error.message);
    res.json({
      success: false,
      error: error.message,
      data: {
        today: getMockToday(),
        ghost: getMockGhost(),
        kills: getMockKills(),
        ghostAge: 30,
        ghostAvailable: false,
      },
    });
  }
});

// GET /api/ghost/history — all snapshots for heatmap
router.get("/history", async (req, res) => {
  try {
    const { data, error } = await getAllSnapshots();

    if (error) {
      return res.json({
        success: false,
        error,
        data: generateMockHistory(),
      });
    }

    res.json({ success: true, data });
  } catch (error) {
    res.json({
      success: false,
      error: error.message,
      data: generateMockHistory(),
    });
  }
});

function normalizeToday(stats) {
  return {
    lectures: {
      attended: stats.course?.lecturesAttended || 42,
      total: stats.course?.lecturesTotal || 60,
    },
    assignments: {
      done: stats.assignments?.completed || 18,
      total: stats.assignments?.total || 25,
    },
    xp: stats.course?.xp || 3450,
    qotdStreak: stats.qotd?.currentStreak || 12,
    leaderboardRank: stats.leaderboard?.rank || 15,
  };
}

function calculateKills(today, ghost) {
  if (!ghost) return { total: 0, list: [] };

  const todayNorm = normalizeToday(today);
  const kills = [];

  if (todayNorm.lectures.attended > (ghost.lectures_attended || 0)) {
    kills.push({
      metric: "Lectures",
      you: todayNorm.lectures.attended,
      ghost: ghost.lectures_attended,
      icon: "📚",
    });
  }
  if (todayNorm.assignments.done > (ghost.assignments_done || 0)) {
    kills.push({
      metric: "Assignments",
      you: todayNorm.assignments.done,
      ghost: ghost.assignments_done,
      icon: "📝",
    });
  }
  if (todayNorm.xp > (ghost.xp || 0)) {
    kills.push({
      metric: "XP",
      you: todayNorm.xp,
      ghost: ghost.xp,
      icon: "⚡",
    });
  }
  if (todayNorm.qotdStreak > (ghost.qotd_streak || 0)) {
    kills.push({
      metric: "QOTD Streak",
      you: todayNorm.qotdStreak,
      ghost: ghost.qotd_streak,
      icon: "🔥",
    });
  }
  if (
    todayNorm.leaderboardRank > 0 &&
    ghost.leaderboard_rank > 0 &&
    todayNorm.leaderboardRank < ghost.leaderboard_rank
  ) {
    kills.push({
      metric: "Leaderboard Rank",
      you: todayNorm.leaderboardRank,
      ghost: ghost.leaderboard_rank,
      icon: "🏆",
    });
  }

  return { total: kills.length, list: kills };
}

function getMockToday() {
  return {
    course: { lecturesAttended: 42, lecturesTotal: 60, xp: 3450 },
    assignments: { completed: 18, total: 25 },
    qotd: { currentStreak: 12, longestStreak: 21 },
    leaderboard: { rank: 15, totalStudents: 200 },
  };
}

function getMockGhost() {
  return {
    date: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0],
    lectures_attended: 30,
    lectures_total: 45,
    assignments_done: 10,
    assignments_total: 18,
    xp: 2100,
    qotd_streak: 5,
    contest_done: 3,
    contest_total: 6,
    leaderboard_rank: 35,
    isMock: true,
  };
}

function getMockKills() {
  return {
    total: 4,
    list: [
      { metric: "Lectures", you: 42, ghost: 30, icon: "📚" },
      { metric: "Assignments", you: 18, ghost: 10, icon: "📝" },
      { metric: "XP", you: 3450, ghost: 2100, icon: "⚡" },
      { metric: "QOTD Streak", you: 12, ghost: 5, icon: "🔥" },
    ],
  };
}

function generateMockHistory() {
  const data = [];
  for (let i = 90; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toISOString().split("T")[0],
      lectures_attended: Math.floor(Math.random() * 5),
      assignments_done: Math.floor(Math.random() * 3),
      xp: Math.floor(Math.random() * 100) + 20,
      qotd_streak: Math.floor(Math.random() * 15),
    });
  }
  return data;
}

export default router;
