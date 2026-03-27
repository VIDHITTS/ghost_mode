import { Router } from "express";
import { forecastQOTD } from "../lib/groq.js";

const router = Router();

// POST /api/forecast — predict next QOTD topic
router.post("/", async (req, res) => {
  try {
    const { titles } = req.body;

    if (!titles || !Array.isArray(titles) || titles.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Please provide an array of QOTD titles",
      });
    }

    const forecast = await forecastQOTD(titles);

    res.json({
      success: true,
      data: forecast,
    });
  } catch (error) {
    console.error("Forecast error:", error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
