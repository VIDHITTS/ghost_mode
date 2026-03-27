import { Router } from "express";
import { getLiveStats } from "../lib/newton.js";
import { saveSnapshot } from "../lib/db.js";

const router = Router();

// POST /api/snapshot — called by cron job, saves daily stats to Supabase
router.post("/", async (req, res) => {
  try {
    console.log("📸 Taking daily snapshot...");

    // Fetch live data from Newton MCP
    const stats = await getLiveStats();

    // Flatten into snapshot format
    const snapshotData = {
      lecturesAttended: stats.course?.lecturesAttended || 0,
      lecturesTotal: stats.course?.lecturesTotal || 0,
      assignmentsDone: stats.assignments?.completed || 0,
      assignmentsTotal: stats.assignments?.total || 0,
      xp: stats.course?.xp || 0,
      qotdStreak: stats.qotd?.currentStreak || 0,
      contestDone: stats.course?.contestsDone || 0,
      contestTotal: stats.course?.contestsTotal || 0,
      leaderboardRank: stats.leaderboard?.rank || 0,
      raw: stats,
    };

    // Save to Supabase
    const result = await saveSnapshot(snapshotData);

    if (result.error) {
      console.error("❌ Snapshot save failed:", result.error);
      return res.status(500).json({
        success: false,
        error: result.error,
      });
    }

    console.log("✅ Snapshot saved successfully");
    res.json({
      success: true,
      message: "Snapshot saved",
      data: snapshotData,
    });
  } catch (error) {
    console.error("❌ Snapshot error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
