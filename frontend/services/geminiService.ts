import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export const sendMessageToGemini = async (
  history: ChatMessage[],
  userMessage: string
): Promise<string> => {
  if (!apiKey) {
    return "Hệ thống AI chưa được cấu hình (Thiếu API Key). Vui lòng liên hệ quản trị viên.";
  }

  try {
    const model = "gemini-2.5-flash";
    const systemInstruction = `Bạn là trợ lý ảo y tế thông minh của nền tảng HealthyAI. 
    Nhiệm vụ của bạn là hỗ trợ người dùng tìm kiếm thông tin y tế cơ bản, gợi ý chuyên khoa phù hợp dựa trên triệu chứng, và hướng dẫn họ đặt lịch khám.
    
    Quy tắc:
    1. Luôn trả lời bằng tiếng Việt, giọng văn ân cần, chuyên nghiệp.
    2. KHÔNG đưa ra chẩn đoán y khoa chính xác hoặc kê đơn thuốc. Luôn khuyên người dùng đi khám bác sĩ.
    3. Nếu người dùng hỏi về triệu chứng, hãy gợi ý chuyên khoa phù hợp (Ví dụ: đau ngực -> Tim mạch, đau răng -> Nha khoa).
    4. Giữ câu trả lời ngắn gọn, súc tích (dưới 150 từ trừ khi cần giải thích chi tiết).
    `;

    // Convert history to format expected by Gemini (if needed, but simple generation usually works with context concatenation or chat session)
    // Here we will use a fresh generation for simplicity with history injected contextually if needed,
    // but the `ai.chats.create` is better for history.

    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      })),
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text || "Xin lỗi, tôi không thể xử lý yêu cầu lúc này.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Đã có lỗi xảy ra khi kết nối với trợ lý ảo. Vui lòng thử lại sau.";
  }
};
