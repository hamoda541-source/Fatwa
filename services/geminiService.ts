
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateFatwa = async (question: string): Promise<string> => {
  try {
    const systemInstruction = `أنت عالم ومفتي إسلامي جليل ومحترم. قدم إجابة واضحة وموجزة ومبنية على أسس علمية للسؤال الديني التالي. يجب أن تكون إجابتك محترمة وغنية بالمعلومات وتستند إلى المبادئ الإسلامية الراسخة. تجنب الآراء الشخصية وركز على الأدلة من القرآن والسنة وأقوال العلماء المعتبرين.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `السؤال: "${question}"`,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
        }
    });

    const text = response.text;
    if (text) {
      return text.trim();
    } else {
      return "لم يتمكن الذكاء الاصطناعي من إنشاء إجابة. يرجى المحاولة مرة أخرى.";
    }
  } catch (error) {
    console.error("Error generating fatwa:", error);
    return "حدث خطأ أثناء محاولة إنشاء الإجابة. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.";
  }
};
