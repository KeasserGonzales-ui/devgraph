import express from "express";
import cors from "cors";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "DevGraph API is running",
  });
});

app.listen(PORT, () => {
  console.log(`DevGraph API running on http://localhost:${PORT}`);
});