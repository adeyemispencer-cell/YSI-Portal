
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ImageSize, AspectRatio, CalendarEvent, DifficultyLevel, Member, Post, QuizData, MatchingPair, MasoyinboQuestion } from "../types";

export const STORAGE_KEYS = {
  USERS: 'ysi_users',
  POSTS: 'ysi_posts',
  CURRENT_USER: 'ysi_current_user',
  CALENDAR: 'ysi_calendar_events',
  NOTIFICATIONS: 'ysi_notifications',
  SCORES: 'ysi_game_scores',
  MASTER_WISDOM: 'ysi_master_wisdom',
  MASTER_CHAPTER: 'ysi_master_chapter',
  MASTER_LOGO: 'ysi_master_logo',
  MASTER_MUSIC: 'ysi_master_music',
  MEETINGS: 'ysi_meetings',
  ATTENDANCE: 'ysi_attendance'
};

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkAndRequestApiKey = async (): Promise<boolean> => {
  const aistudio = (window as any).aistudio;
  if (!aistudio) return true;
  const hasKey = await aistudio.hasSelectedApiKey();
  if (!hasKey) { 
    await aistudio.openSelectKey(); 
    return true; 
  }
  return true;
};

export const generateDailyWisdom = async (): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a powerful and deep Yorùbá proverb with its English translation and a brief spiritual insight. Format it beautifully as a single short paragraph.",
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });
    return response.text || "Eni ti o ba fe ki oruko re duro, o gbodo se rere.";
  } catch (e) {
    return "Ìrìn àjò ọmọ-adáríhurun kì í ṣe ti ojú kan.";
  }
};

export const generateFinancialReport = async (summary: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are the Treasurer of Yoruba Supreme Indigenes. Create a formal, professional, and culturally rich financial report for the community wall based on these stats: ${summary}. Use royal language and include a Yoruba greeting.`,
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });
    return response.text || "Financial report content generation failed.";
  } catch (e) {
    return "The treasury report is currently unavailable.";
  }
};

export const generateSpeech = async (text: string): Promise<string> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Deep, authoritative MALE Yorùbá voice. Strict tonal marks: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      },
    });
    const audioData = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
    return audioData ? `data:audio/pcm;base64,${audioData}` : "";
  } catch (e: any) {
    if (e.status === 429) throw new Error("QUOTA_EXCEEDED");
    throw e;
  }
};

export const searchHeritage = async (query: string, useMaps: boolean, period?: string) => {
  const ai = getAI();
  const tools = useMaps ? [{ googleMaps: {} }] : [{ googleSearch: {} }];
  const model = useMaps ? 'gemini-2.5-flash-lite-latest' : 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model: model,
    contents: `Scholarly Yorùbá history on: ${query}. Period: ${period || 'All'}.`,
    config: { tools }
  });
  return {
    text: response.text,
    groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
};

export const generateQuizQuestion = async (difficulty: DifficultyLevel): Promise<QuizData> => {
  const ai = getAI();
  const diffLabel = difficulty === 'Experts' ? 'Advanced' : difficulty;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a Yoruba fill-in-the-blank quiz (____) for ${diffLabel} level. Include english translation.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          sentence: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          answer: { type: Type.STRING },
          english: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["sentence", "options", "answer", "english", "explanation"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const generateMatchingGame = async (difficulty: DifficultyLevel): Promise<MatchingPair[]> => {
  const ai = getAI();
  const diffLabel = difficulty === 'Experts' ? 'Advanced' : difficulty;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 4 matching pairs of Yoruba words and their English translations for ${diffLabel} level.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            yoruba: { type: Type.STRING },
            english: { type: Type.STRING }
          },
          required: ["id", "yoruba", "english"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const generateMasoyinboGame = async (difficulty: DifficultyLevel): Promise<MasoyinboQuestion> => {
  const ai = getAI();
  const diffLabel = difficulty === 'Experts' ? 'Advanced' : difficulty;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a Yoruba cultural trivia question for ${diffLabel} level.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          answer: { type: Type.STRING },
          explanation: { type: Type.STRING }
        },
        required: ["type", "question", "options", "answer", "explanation"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const translateOrTeach = async (text: string, mode: 'translate' | 'teach'): Promise<string> => {
  const ai = getAI();
  const prompt = mode === 'translate' 
    ? `Translate clearly into Yorùbá with correct tonal marks: ${text}`
    : `Explain the cultural and spiritual context of this Yorùbá concept/word: ${text}`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });
  return response.text || "";
};

export const generateProImage = async (prompt: string, size: ImageSize, ratio: AspectRatio): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: ratio as any,
        imageSize: size as any
      }
    }
  });
  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to generate image.");
};

export const editImage = async (base64: string, prompt: string, mimeType: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64, mimeType: mimeType } },
        { text: prompt }
      ]
    }
  });
  const parts = response.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("Failed to edit image.");
};

export const generateVeoVideo = async (prompt: string, imageBase64: string, mimeType: string, aspectRatio: "16:9" | "9:16"): Promise<string> => {
  const ai = getAI();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    image: {
      imageBytes: imageBase64,
      mimeType: mimeType,
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio
    }
  });
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({operation: operation});
  }
  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed.");
  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

export const getChatResponse = async (history: any[], message: string): Promise<string> => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
    config: {
      systemInstruction: "You are the YSI Assistant, an expert in Yorùbá culture and community. Answer based on indigenous wisdom."
    }
  });
  const response = await chat.sendMessage({ message });
  return response.text || "";
};

export const getStoredPosts = (): Post[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.POSTS);
  return stored ? JSON.parse(stored) : [];
};

export const generateCalendarEvents = async (month: string, year: number): Promise<CalendarEvent[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate 3 upcoming cultural events or Yorùbá celebrations for ${month} ${year}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            date: { type: Type.STRING, description: 'YYYY-MM-DD' },
            type: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["id", "title", "date", "type", "description"]
        }
      }
    }
  });
  const events = JSON.parse(response.text || '[]');
  return events.map((e: any) => ({
    ...e,
    type: (['EVENT', 'BIRTHDAY', 'HOLIDAY'].includes(e.type) ? e.type : 'EVENT') as any
  }));
};
