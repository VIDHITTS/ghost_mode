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

// Call a Newton MCP tool
async function callTool(toolName, args = {}) {
  try {
    const client = await getClient();
    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });

    // Parse the response content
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
    console.error(`Error calling Newton MCP tool "${toolName}":`, error.message);
    throw error;
  }
}

// ============ Newton MCP Tool Wrappers ============

export async function getCourseOverview() {
  return callTool("get_course_overview");
}

export async function getQOTD() {
  return callTool("get_qotd");
}

export async function getAssignments() {
  return callTool("get_assignments");
}

export async function getSchedule() {
  return callTool("get_schedule");
}

export async function getLeaderboard() {
  return callTool("get_leaderboard");
}

export async function getAttendance() {
  return callTool("get_attendance");
}

export async function getContests() {
  return callTool("get_contests");
}

// Get combined live stats
export async function getLiveStats() {
  const results = {};

  const calls = [
    { key: "course", fn: getCourseOverview },
    { key: "qotd", fn: getQOTD },
    { key: "assignments", fn: getAssignments },
    { key: "leaderboard", fn: getLeaderboard },
  ];

  // Call all tools in parallel
  const settled = await Promise.allSettled(calls.map((c) => c.fn()));

  calls.forEach((call, i) => {
    if (settled[i].status === "fulfilled") {
      results[call.key] = settled[i].value;
    } else {
      results[call.key] = { error: settled[i].reason?.message || "Failed" };
    }
  });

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
