
import express from "express";
import { generateSpeech } from "../controllers/ttsController.js";

const router = express.Router();

router.post("/generate", generateSpeech);

export default router;
