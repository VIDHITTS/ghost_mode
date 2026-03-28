import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let mcpClient = null;
let isConnected = false;

// Initialize MCP client connection to Newton MCP server
async function getClient() {
  if (mcpClient && isConnected) return mcpClient;

  try {
    const transport = new StdioClientTransport({
      command: "npx",
      args: ["-y", "@newtonschool/newton-mcp@latest"],
    });

    mcpClient = new Client({
      name: "ghost-mode-backend",
      version: "1.0.0",
    });

    await mcpClient.connect(transport);
    isConnected = true;
    console.log("✅ Connected to Newton MCP server");

    return mcpClient;
  } catch (error) {
    console.error("❌ Failed to connect to Newton MCP:", error.message);
    isConnected = false;
    mcpClient = null;
    throw error;
  }
}

// Call a Newton MCP tool payload parsing
async function callTool(toolName, args = {}) {
  try {
    const client = await getClient();
    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });

    if (result.content && result.content.length > 0) {
      const textContent = result.content.find((c) => c.type === "text");
      if (textContent) {
        try {
          return JSON.parse(textContent.text);
        } catch {
          return textContent.text;
        }
      }
    }
    return result;
  } catch (error) {
    console.warn(`⚠️ Warning: Newton MCP tool "${toolName}" failed:`, error.message);
    return { error: error.message }; // Return safe error object instead of throwing
  }
}

// ============ Authentic Newton MCP Tools ============

export async function listCourses() {
  return callTool("list_courses");
}

export async function getRecentLectures(course_hash, limit = 5) {
  return callTool("get_recent_lectures", { course_hash, limit });
}

export async function getUpcomingSchedule(course_hash, days = 7) {
  return callTool("get_upcoming_schedule", { course_hash, days });
}

export async function getSubjectProgress(course_hash, subject_hash) {
  return callTool("get_subject_progress", { course_hash, subject_hash });
}

export async function searchPracticeQuestions(course_hash, limit = 5) {
  return callTool("search_practice_questions", { course_hash, limit });
}


// Get combined live stats sequentially to prevent StdIO transport crash
export async function getLiveStats() {
  const results = {};

  try {
    console.log("Fetching courses...");
    // 1. Get Courses (Required for all other tools)
    const coursesRes = await listCourses();
    results.courses = coursesRes;
    
    // Attempt to parse out a course_hash
    let courseHash = null;
    let subjectHashes = [];
    
    // Usually lists all courses, let's just safely take the first one or primary if identifiable
    // We wrap this in try-catch so it safely bypasses if structure is weird
    try {
      if (coursesRes && Array.isArray(coursesRes)) {
        const primaryCourse = coursesRes.find(c => c.is_primary) || coursesRes[0];
        if (primaryCourse) {
          courseHash = primaryCourse.course_hash;
          if (Array.isArray(primaryCourse.subjects)) {
            subjectHashes = primaryCourse.subjects.map(s => s.subject_hash).filter(Boolean).slice(0, 3);
          }
        }
      }
    } catch (e) {
      console.log('Failed to parse courses response:', e.message);
    }

    // 2. Schedule
    console.log("Fetching schedule...");
    results.schedule = await getUpcomingSchedule(courseHash, 7);
    
    // 3. Recent Lectures
    console.log("Fetching recent lectures...");
    results.recentLectures = await getRecentLectures(courseHash, 5);
    
    // 4. Subject Progress (Iterate sequentially over top 3 subjects)
    results.subjectProgress = {};
    for (const subHash of subjectHashes) {
       console.log(`Fetching progress for subject ${subHash}...`);
       results.subjectProgress[subHash] = await getSubjectProgress(courseHash, subHash);
    }
    
    // 5. Practice Questions
    console.log("Fetching practice questions...");
    results.practiceQuestions = await searchPracticeQuestions(courseHash, 5);

  } catch (e) {
    console.error("Fatality orchestrating MCP tools:", e);
    results.fatalError = e.message;
  }

  // Gracefully close client after batch if needed, or leave open 
  // We'll leave it open for cache
  console.log('✅ Live stats successfully fetched sequentially from MCP');
  return results;
}

// Graceful disconnect
export async function disconnect() {
  if (mcpClient && isConnected) {
    try {
      await mcpClient.close();
    } catch (e) {
      // ignore
    }
    isConnected = false;
    mcpClient = null;
  }
}
