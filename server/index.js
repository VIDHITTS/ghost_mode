import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import liveRouter from "./routes/live.js";
import snapshotRouter from "./routes/snapshot.js";
import ghostRouter from "./routes/ghost.js";
import forecastRouter from "./routes/forecast.js";
import attendanceRouter from "./routes/attendance.js";

dotenv.config({ path: "../.env" });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/live", liveRouter);
app.use("/api/snapshot", snapshotRouter);
app.use("/api/ghost", ghostRouter);
app.use("/api/forecast", forecastRouter);
app.use("/api/attendance", attendanceRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "ghost-mode-backend",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
  👻 Ghost Mode Backend
  ─────────────────────
  Server:    http://localhost:${PORT}
  Health:    http://localhost:${PORT}/api/health
  Live:      http://localhost:${PORT}/api/live
  Ghost:     http://localhost:${PORT}/api/ghost
  Snapshot:  POST http://localhost:${PORT}/api/snapshot
  Forecast:  POST http://localhost:${PORT}/api/forecast
  `);
});

export default app;
