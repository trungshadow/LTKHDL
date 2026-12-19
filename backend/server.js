import ttsRoutes from "./routes/ttsRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiRoutes from "./routes/aiRoutes.js";
import path from "path";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
}));

app.use(express.json({ limit: "10mb" }));

app.use("/api/ai", aiRoutes);
app.use("/api/tts", ttsRoutes);

app.use(
  "/audio",
  express.static(path.join(process.cwd(), "public", "audio"))
);
app.get("/", (req, res) => {
  res.json({
    message: "TikTok3D AI Backend đang hoạt động!",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AI Backend running at http://localhost:${PORT}`);
});
