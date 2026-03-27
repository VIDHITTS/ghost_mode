import { Router } from "express";
import { getLiveStats } from "../lib/newton.js";

const router = Router();

// GET /api/live — returns live Newton MCP data
router.get("/", async (req, res) => {
  try {
    const stats = await getLiveStats();

    // Normalize the data into a clean format
    const normalized = {
      timestamp: new Date().toISOString(),
      lectures: {
        attended: stats.course?.lecturesAttended || 0,
        total: stats.course?.lecturesTotal || 0,
        percentage: stats.course?.lecturesTotal
          ? Math.round(
              (stats.course.lecturesAttended / stats.course.lecturesTotal) * 100
            )
          : 0,
      },
      assignments: {
        done: stats.assignments?.completed || 0,
        total: stats.assignments?.total || 0,
        percentage: stats.assignments?.total
          ? Math.round(
              (stats.assignments.completed / stats.assignments.total) * 100
            )
          : 0,
      },
      qotd: {
        streak: stats.qotd?.currentStreak || 0,
        longestStreak: stats.qotd?.longestStreak || 0,
      },
      xp: stats.course?.xp || 0,
      leaderboard: {
        rank: stats.leaderboard?.rank || 0,
        totalStudents: stats.leaderboard?.totalStudents || 0,
      },
      raw: stats,
    };

    res.json({ success: true, data: normalized });
  } catch (error) {
    console.error("Live stats error:", error.message);

    // Return mock data when Newton MCP isn't available
    res.json({
      success: false,
      error: error.message,
      data: getMockData(),
    });
  }
});

function getMockData() {
  return {
    timestamp: new Date().toISOString(),
    lectures: { attended: 42, total: 60, percentage: 70 },
    assignments: { done: 18, total: 25, percentage: 72 },
    qotd: { streak: 12, longestStreak: 21 },
    xp: 3450,
    leaderboard: { rank: 15, totalStudents: 200 },
    raw: {},
    isMock: true,
  };
}

export default router;
