import { Router } from "express";
import { getLiveStats } from "../lib/newton.js";

const router = Router();

// GET /api/attendance — returns grouped attendance by subject using authentic MCP data
router.get("/", async (req, res) => {
  try {
    console.log('Fetching live stats to extract attendance...');
    const stats = await getLiveStats();
    
    // Attempt to synthesize the attendance format the frontend expects from authentic MCP subject progress
    const subjects = {};

    if (stats.subjectProgress && typeof stats.subjectProgress === 'object') {
       Object.values(stats.subjectProgress).forEach(prog => {
          if (Array.isArray(prog)) {
             prog.forEach(topic => {
                const subjectName = topic.subject_name || topic.name || 'Unknown Subject';
                const attended = parseInt(topic.lessons_done || topic.lectures_attended || 0);
                const total = parseInt(topic.total_lessons || 0);

                if (!subjects[subjectName]) {
                  subjects[subjectName] = {
                    name: subjectName,
                    theory: { attended: 0, total: 0, classes: [] },
                    lab: { attended: 0, total: 0, classes: [] },
                  };
                }

                // Push to theory sequentially (assuming mostly theory in basic topic lists)
                subjects[subjectName].theory.attended += attended;
                subjects[subjectName].theory.total += total;
                subjects[subjectName].theory.classes.push({
                   name: topic.topic_name || topic.title || 'Topic',
                   attended,
                   total
                });
             });
          }
       });
    }

    const grouped = Object.values(subjects);
    if (grouped.length === 0) {
       return res.json({ success: true, data: getMockAttendance(), isFallback: true });
    }
    
    res.json({ success: true, data: grouped });
  } catch (error) {
    console.error("Attendance error:", error.message, error.stack);
    // Return mock data
    res.json({
      success: false,
      error: error.message,
      data: getMockAttendance(),
    });
  }
});

function getMockAttendance() {
  return [
    {
      name: 'AIML',
      theory: { attended: 28, total: 35, classes: [{ name: 'AIMLTuring', attended: 28, total: 35 }] },
      lab: { attended: 12, total: 14, classes: [{ name: 'AIMLEnigma', attended: 12, total: 14 }] },
    },
    {
      name: 'DVA',
      theory: { attended: 30, total: 35, classes: [{ name: 'DVATuring', attended: 30, total: 35 }] },
      lab: { attended: 13, total: 14, classes: [{ name: 'DVAEnigma', attended: 13, total: 14 }] },
    },
    {
      name: 'SESD',
      theory: { attended: 26, total: 35, classes: [{ name: 'SETuring', attended: 26, total: 35 }] },
      lab: { attended: 11, total: 14, classes: [{ name: 'SEEnigma', attended: 11, total: 14 }] },
    },
    {
      name: 'D Maths',
      theory: { attended: 32, total: 35, classes: [{ name: 'D MathsTuring', attended: 32, total: 35 }] },
      lab: { attended: 0, total: 0, classes: [] },
    },
  ];
}

export default router;
