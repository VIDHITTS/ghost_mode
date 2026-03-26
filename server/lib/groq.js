import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const groqApiKey = process.env.GROQ_API_KEY;
let groqClient = null;

if (groqApiKey) {
  groqClient = new Groq({ apiKey: groqApiKey });
  console.log("✅ Groq API configured");
} else {
  console.warn("⚠️  Groq API key not set. Using JS keyword analysis fallback.");
}

// Topic keyword mapping for JS-based analysis
const TOPIC_KEYWORDS = {
  "Arrays": ["array", "subarray", "sum", "element", "index", "rotate", "sort"],
  "Strings": ["string", "substring", "palindrome", "anagram", "character", "reverse"],
  "Linked Lists": ["linked list", "node", "pointer", "reverse list", "merge list"],
  "Trees": ["tree", "binary", "bst", "traversal", "node", "leaf", "root", "depth"],
  "Dynamic Programming": ["dp", "dynamic", "memoization", "tabulation", "optimal", "subproblem"],
  "Graphs": ["graph", "dfs", "bfs", "shortest path", "cycle", "connected", "vertex"],
  "Stack & Queue": ["stack", "queue", "push", "pop", "bracket", "parenthes"],
  "Sliding Window": ["window", "sliding", "subarray", "consecutive", "maximum sum"],
  "Two Pointers": ["two pointer", "left right", "pair", "triplet"],
  "Binary Search": ["binary search", "search", "sorted", "mid", "lower bound", "upper bound"],
  "Recursion": ["recursion", "recursive", "backtrack", "permutation", "combination"],
  "Hashing": ["hash", "map", "set", "frequency", "count", "duplicate"],
  "Greedy": ["greedy", "optimal", "minimum cost", "maximum profit", "interval"],
  "Sorting": ["sort", "merge sort", "quick sort", "bubble", "insertion", "order"],
  "Heap": ["heap", "priority queue", "kth largest", "kth smallest", "median"],
};

// Pure JS keyword analysis fallback
function analyzeTopicsJS(titles) {
  const topicScores = {};

  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    topicScores[topic] = 0;
    for (const title of titles) {
      const lower = title.toLowerCase();
      for (const keyword of keywords) {
        if (lower.includes(keyword)) {
          topicScores[topic]++;
        }
      }
    }
  }

  // Sort by frequency
  const sorted = Object.entries(topicScores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1]);

  if (sorted.length === 0) {
    return {
      prediction: "Mixed Topics",
      confidence: 30,
      analysis: "Not enough data to predict a pattern",
      topTopics: [],
    };
  }

  const total = sorted.reduce((sum, [, s]) => sum + s, 0);
  const topTopics = sorted.slice(0, 5).map(([topic, score]) => ({
    topic,
    score,
    percentage: Math.round((score / total) * 100),
  }));

  // The most frequent topic has the highest chance
  const topTopic = sorted[0];
  const confidence = Math.min(90, Math.round((topTopic[1] / total) * 100) + 20);

  return {
    prediction: topTopic[0],
    confidence,
    analysis: `Based on ${titles.length} past QOTDs, "${topTopic[0]}" appears most frequently.`,
    topTopics,
  };
}

// Groq-powered analysis
async function analyzeTopicsGroq(titles) {
  if (!groqClient) return analyzeTopicsJS(titles);

  try {
    const prompt = `Based on these past ${titles.length} Question of the Day (QOTD) titles from a DSA/programming course, predict what topic is most likely to appear next.

Past QOTD titles:
${titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}

Respond in JSON format:
{
  "prediction": "Topic Name",
  "confidence": 75,
  "analysis": "Brief explanation of the pattern",
  "topTopics": [{"topic": "Name", "percentage": 40}]
}`;

    const completion = await groqClient.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: "You are a DSA topic pattern analyzer. Respond ONLY with valid JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 500,
      response_format: { type: "json_object" },
    });

    const response = completion.choices[0]?.message?.content;
    return JSON.parse(response);
  } catch (error) {
    console.error("Groq API error, falling back to JS analysis:", error.message);
    return analyzeTopicsJS(titles);
  }
}

// Main export — uses Groq if available, JS fallback otherwise
export async function forecastQOTD(titles) {
  if (groqClient) {
    return analyzeTopicsGroq(titles);
  }
  return analyzeTopicsJS(titles);
}

export default { forecastQOTD };
