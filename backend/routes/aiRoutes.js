
import express from "express";
import { generatePresentation } from "../controllers/aiController.js";

const router = express.Router();

router.post("/generate", generatePresentation);

export default router;
