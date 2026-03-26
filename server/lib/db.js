import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "⚠️  Supabase credentials not set. Database features will be unavailable."
  );
}

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Save a daily snapshot
export async function saveSnapshot(data) {
  if (!supabase) {
    console.warn("Supabase not configured, skipping snapshot save");
    return { error: "Supabase not configured" };
  }

  const today = new Date().toISOString().split("T")[0];

  const { data: result, error } = await supabase
    .from("snapshots")
    .upsert(
      {
        date: today,
        lectures_attended: data.lecturesAttended || 0,
        lectures_total: data.lecturesTotal || 0,
        assignments_done: data.assignmentsDone || 0,
        assignments_total: data.assignmentsTotal || 0,
        xp: data.xp || 0,
        qotd_streak: data.qotdStreak || 0,
        contest_done: data.contestDone || 0,
        contest_total: data.contestTotal || 0,
        leaderboard_rank: data.leaderboardRank || 0,
        raw_json: data.raw || {},
      },
      { onConflict: "date" }
    )
    .select();

  if (error) {
    console.error("Error saving snapshot:", error);
    return { error };
  }

  return { data: result };
}

// Get snapshot for a specific date
export async function getSnapshot(date) {
  if (!supabase) return { data: null, error: "Supabase not configured" };

  const { data, error } = await supabase
    .from("snapshots")
    .select("*")
    .eq("date", date)
    .single();

  return { data, error };
}

// Get all snapshots for heatmap
export async function getAllSnapshots() {
  if (!supabase) return { data: [], error: "Supabase not configured" };

  const { data, error } = await supabase
    .from("snapshots")
    .select("*")
    .order("date", { ascending: true });

  return { data: data || [], error };
}

// Get snapshot from N days ago (for ghost)
export async function getGhostSnapshot(daysAgo = 30) {
  if (!supabase) return { data: null, error: "Supabase not configured" };

  const ghostDate = new Date();
  ghostDate.setDate(ghostDate.getDate() - daysAgo);
  const dateStr = ghostDate.toISOString().split("T")[0];

  return getSnapshot(dateStr);
}

export default supabase;
