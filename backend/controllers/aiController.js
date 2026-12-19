
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

export const generatePresentation = async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey.trim() === "") {
      return res.status(500).json({
        success: false,
        message: "Chưa cấu hình GEMINI_API_KEY trong file .env",
      });
    }

    const { data, topic } = req.body;

    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Chưa nhận được dữ liệu Excel hợp lệ.",
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey.trim(),
    });

    const sampleData = data.slice(0, 300);

const prompt = `
Bạn là một chuyên gia phân tích dữ liệu TikTok Việt Nam.

QUY ĐỊNH BẮT BUỘC:
- Chỉ sử dụng TIẾNG VIỆT trong toàn bộ câu trả lời.
- Tuyệt đối không sử dụng tiếng Anh.
- Không viết lời chào hoặc tiêu đề bằng tiếng Anh.
- Sử dụng văn phong học thuật, tự nhiên, phù hợp với sinh viên bảo vệ đồ án trước giảng viên.
- Các thuật ngữ chuyên ngành nếu cần phải giải thích bằng tiếng Việt.

CHỦ ĐỀ:
${topic || "Phân tích dữ liệu TikTok Việt Nam"}

DỮ LIỆU:
${JSON.stringify(sampleData)}

NỘI DUNG CẦN TRÌNH BÀY:
1. Giới thiệu mục tiêu phân tích.
2. Giới thiệu các chỉ số dữ liệu.
3. Phân tích lượt xem, lượt thích, bình luận và chia sẻ.
4. Phân tích tỷ lệ tương tác.
5. Nhận xét xu hướng.
6. Kết luận và đề xuất.

CHỈ TRẢ VỀ BÀI THUYẾT TRÌNH BẰNG TIẾNG VIỆT.
Không tự tạo số liệu không có trong dữ liệu.
`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
    });

    return res.json({
      success: true,
      presentation: response.text,
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Gemini API gặp lỗi.",
      error: error.message || String(error),
    });
  }
};
