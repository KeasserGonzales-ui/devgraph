import express from "express";
import cors from "cors";
import { checkDatabaseConnection } from "./services/databaseService";
import graphRoutes from "./routes/graphRoutes";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  const databaseConnected = await checkDatabaseConnection();

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "DevGraph API and CognoDB are running"
      : "DevGraph API is running, but CognoDB is unavailable",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

app.use("/api/graph", graphRoutes);

app.listen(PORT, () => {
  console.log(`DevGraph API running on http://localhost:${PORT}`);
});