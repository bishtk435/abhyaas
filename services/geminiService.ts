import { GoogleGenAI } from "@google/genai";
import { ExamResult } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in process.env.API_KEY");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzePerformance = async (result: ExamResult): Promise<string> => {
  const client = getClient();
  if (!client) {
    return "AI Analysis is unavailable because the API Key is missing. Please configure your environment.";
  }

  const dataSummary = {
    score: result.score,
    accuracy: result.accuracy,
    totalTime: result.totalTimeSpent,
    questions: result.questionWiseStats.map(q => ({
      topic: q.question.topic,
      isCorrect: q.isCorrect,
      timeSpent: q.response.timeSpentSeconds,
      idealTime: q.question.idealTimeSeconds,
      status: q.response.status
    }))
  };

  const prompt = `
    You are a strict but encouraging competitive exam coach. Analyze the student's performance data provided below in JSON format.
    
    Data: ${JSON.stringify(dataSummary)}

    Please provide a concise analysis (max 200 words) covering:
    1. **Overall Verdict**: Are they ready?
    2. **Time Management**: Did they spend too much time on wrong answers? Did they rush?
    3. **Weak Areas**: Which topics need immediate attention?
    4. **Actionable Tip**: One specific thing to do before the next mock.

    Format the output with clear headings using Markdown.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while generating the AI analysis. Please try again later.";
  }
};