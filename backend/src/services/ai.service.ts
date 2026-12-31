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

// ===== Embeddings (for semantic search) =====
const EMBED_MODEL = process.env.GEMINI_EMBED_MODEL ?? 'gemini-embedding-001';
export const EMBED_DIMENSIONS = 768; // must match vector(768) in schema.sql

/**
 * DOCUMENT = a note being saved, QUERY = what the user typed in search.
 * Telling the model which is which gives better matches.
 */
export type EmbedTask = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY';

/**
 * Turns texts into vectors of 768 numbers that describe their meaning.
 * Many texts go in ONE API call (a batch), which is faster than one call per text.
 */
export const embedMany = async (texts: string[], taskType: EmbedTask) => {
  try {
    const response = await ai.models.embedContent({
      model: EMBED_MODEL,
      contents: texts,
      config: { taskType, outputDimensionality: EMBED_DIMENSIONS },
    });
    const vectors = (response.embeddings ?? []).map((embedding) => embedding.values ?? []);
    if (vectors.length !== texts.length || vectors.some((v) => v.length !== EMBED_DIMENSIONS)) {
      throw new Error('Bad embedding reply');
    }
    return vectors;
  } catch (error) {
    console.error('Gemini embedding error:', error);
    throw new AppError(502, 'AI search is not available, please try again');
  }
};

/** One text to one vector. */
export const embed = async (text: string, taskType: EmbedTask) => (await embedMany([text], taskType))[0];
