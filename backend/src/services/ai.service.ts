import { GoogleGenAI } from '@google/genai';
import { AppError } from '../utils/AppError.js';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';

const askGemini = async (prompt: string) => {
    try {
        const response = await ai.models.generateContent ({ model: MODEL , contents: prompt});
        const text = response.text?.trim();
        if (!text) throw new Error ('Empty AI reply ');
        return text;
    }
    catch (error) {
    console.error('Gemini error:', error);
    throw new AppError(502, 'AI service is not available, please try again');
  }

};
export const summarise = (content: string) =>
  askGemini(`Summarise this note in 3 short bullet points. Use simple words.\n\nNote:\n${content}`);

export const answerQuestion = (content: string, question: string) =>
  askGemini(
    `Answer the question using ONLY the note below. ` +
      `If the note does not contain the answer, say "This note does not say."\n\n` +
      `Note:\n${content}\n\nQuestion: ${question}`,
  );