
import { EdgeTTS } from "node-edge-tts";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";

export const generateSpeech = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp nội dung cần đọc.",
      });
    }

    if (text.length > 12000) {
      return res.status(400).json({
        success: false,
        message: "Văn bản quá dài. Vui lòng chia thành các phần ngắn hơn.",
      });
    }

    const outputDir = path.join(process.cwd(), "public", "audio");
    await fs.mkdir(outputDir, { recursive: true });

    const filename = `${randomUUID()}.mp3`;
    const outputPath = path.join(outputDir, filename);

    const tts = new EdgeTTS({
      voice: "vi-VN-HoaiMyNeural",
      lang: "vi-VN",
      outputFormat: "audio-24khz-48kbitrate-mono-mp3",
      rate: "+0%",
      pitch: "+0Hz",
      volume: "+0%",
    });

    await tts.ttsPromise(text.trim(), outputPath);

    return res.json({
      success: true,
      message: "Đã tạo âm thanh thành công.",
      audioUrl: `/audio/${filename}`,
    });
  } catch (error) {
    console.error("EDGE TTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể tạo giọng đọc. Hãy kiểm tra kết nối Internet hoặc dịch vụ TTS.",
      error: error.message || String(error),
    });
  }
};
