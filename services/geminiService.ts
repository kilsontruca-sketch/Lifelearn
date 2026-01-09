import { GoogleGenAI, Modality } from "@google/genai";
import { MODEL_CONFIGS } from "../constants";
import { DocumentType, ToneStyle, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateEducationalContent = async (
  docType: DocumentType,
  topic: string,
  tone: ToneStyle,
  audience: string,
  language: Language
): Promise<string> => {
  // Use complex reasoning model for tasks requiring logic, structure, or detail
  const isComplex = 
    docType === DocumentType.MATH_WORKSHEET || 
    docType === DocumentType.LESSON_PLAN || 
    docType === DocumentType.MEDICAL_PROTOCOL ||
    docType === DocumentType.RESEARCH_PROPOSAL ||
    docType === DocumentType.PROJECT_PROPOSAL ||
    docType === DocumentType.SCIENCE_LAB_REPORT ||
    docType === DocumentType.QUIZ_GENERATION;

  const model = isComplex ? MODEL_CONFIGS.COMPLEX_REASONING : MODEL_CONFIGS.FAST_TEXT;

  let systemInstruction = `You are an expert educator and professional trainer. 
  You must generate content strictly in the following language: ${language}.
  Tone: ${tone}. Target Audience: ${audience}.
  If the content is a tutorial or protocol, ensure clear, step-by-step instructions in ${language}.`;

  let prompt = `Create a ${docType.replace(/_/g, ' ')} about: "${topic}".`;

  // Specific Prompt Modifiers
  if (docType === DocumentType.MATH_WORKSHEET || docType === DocumentType.QUIZ_GENERATION) {
    prompt += " Ensure the problems/questions are solvable and include an answer key (Gabarito) at the very end.";
  }
  if (docType === DocumentType.MEDICAL_PROTOCOL) {
    prompt += " Use precise professional terminology but provide clear voice-ready instructions.";
  }
  if (docType === DocumentType.FLASHCARDS) {
    prompt += " Format the output as a clear list of Term: Definition pairs.";
  }
  if (docType === DocumentType.RECIPE_GENERATOR) {
    prompt += " Include preparation time, cooking time, and step-by-step instructions.";
  }
  if (docType === DocumentType.TRAVEL_ITINERARY) {
    prompt += " Organize by day, including morning, afternoon, and evening activities.";
  }
  if (docType === DocumentType.RESUME_CV) {
    prompt += " Use standard professional resume formatting sections (Experiência, Educação, Habilidades).";
  }

  const config: any = { systemInstruction };

  if (isComplex) {
    config.thinkingConfig = { thinkingBudget: 2048 }; 
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config
    });
    return response.text || "Conteúdo não gerado.";
  } catch (error) {
    console.error("GenAI Text Error:", error);
    throw error;
  }
};

export const generateCourseSyllabus = async (topic: string, language: Language): Promise<string> => {
  const systemInstruction = `You are a curriculum designer. Create a detailed course syllabus in ${language}. 
  The output should be formatted as Markdown with clear Modules and Lessons.
  Include a "Visão Geral do Curso" (Course Overview) and "Objetivos de Aprendizado" (Learning Outcomes).`;
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_CONFIGS.COMPLEX_REASONING,
      contents: `Create a complete online course syllabus for: ${topic}`,
      config: { systemInstruction }
    });
    return response.text || "Falha ao gerar curso.";
  } catch (error) {
    console.error("Course Gen Error:", error);
    throw error;
  }
};

export const generateVoiceInstruction = async (text: string, language: Language): Promise<string | null> => {
  // Map languages to specific voice configs if needed, defaulting to generic prebuilt
  // Currently simplified to use a standard clear voice.
  try {
    const response = await ai.models.generateContent({
      model: MODEL_CONFIGS.TTS,
      contents: { parts: [{ text }] },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Fenrir' }, // Deep, professional voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};

export const generateEducationalImage = async (topic: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_CONFIGS.IMAGE_GEN,
      contents: {
        parts: [{ text: `A clear, educational illustration suitable for a textbook or presentation about: ${topic}. Minimalist style. No text in image.` }]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("GenAI Image Error:", error);
    return null;
  }
};

export const getAiClient = () => ai;