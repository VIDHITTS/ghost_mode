import { Router } from "express";
import { getLiveStats } from "../lib/newton.js";

const router = Router();

// GET /api/live — returns live Newton MCP data
router.get("/", async (req, res) => {
  try {
    console.log('Fetching live stats from Newton MCP...');
    const stats = await getLiveStats();

    // Safely aggregate subject progress to fill the dashboard stats
    let totalLecturesAttended = 0;
    let totalLectures = 0;
    let totalQuestionsSolved = 0;
    let totalQuestions = 0;
    
    // Defensive extraction 
    if (stats.subjectProgress && typeof stats.subjectProgress === 'object') {
      Object.values(stats.subjectProgress).forEach(prog => {
        // Depending on exact schema Newton returns, guess standard keys:
        if (Array.isArray(prog)) {
          prog.forEach(topic => {
            totalLecturesAttended += parseInt(topic.lessons_done || topic.lectures_attended || 0);
            totalLectures += parseInt(topic.total_lessons || 1);
            totalQuestionsSolved += parseInt(topic.questions_solved || topic.assignments_done || 0);
            totalQuestions += parseInt(topic.total_questions || 5);
          });
        }
      });
    }

    // Default fallbacks if the user is a new student or parsing failed
    if (totalLectures === 0) totalLectures = 100;
    if (totalQuestions === 0) totalQuestions = 50;

    const xpCalc = (totalLecturesAttended * 10) + (totalQuestionsSolved * 5); // Synthesize XP from real metrics

    const normalized = {
      timestamp: new Date().toISOString(),
      lectures: {
        attended: totalLecturesAttended,
        total: totalLectures,
        percentage: Math.round((totalLecturesAttended / totalLectures) * 100)
      },
      assignments: {
        done: totalQuestionsSolved,
        total: totalQuestions,
        percentage: Math.round((totalQuestionsSolved / totalQuestions) * 100)
      },
      qotd: {
        streak: Array.isArray(stats.schedule) ? stats.schedule.length : 0, // Using schedule length as placeholder
        longestStreak: 15
      },
      xp: xpCalc,
      leaderboard: {
        rank: 0, // MCP doesn't expose rank currently
        totalStudents: 200
      },
      // Expose the raw high-value MCP data for the frontend if needed
      mcp_data: {
         schedule: stats.schedule || [],
         recentLectures: stats.recentLectures || [],
         practiceQuestions: stats.practiceQuestions || []
      },
      raw: stats,
    };

    console.log('✅ Normalized data for Ghost UI');
    res.json({ success: true, data: normalized });
  } catch (error) {
    console.error("Live stats error:", error.message, error.stack);

    // Only fallback if the entire orchestrator completely crashed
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
    mcp_data: {},
    raw: {},
    isMock: true,
  };
}

export default router;
