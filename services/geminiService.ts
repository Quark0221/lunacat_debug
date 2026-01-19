
import { GoogleGenAI, Type } from "@google/genai";

// Initialize the Google GenAI client following strict guidelines: use process.env.API_KEY directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBedtimeStory = async (theme: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `编写一个舒缓的、约300字的睡前故事，重点是放松和宁静。主题：${theme}。以建议做三次深呼吸结束故事。请用中文书写。`,
    config: {
      temperature: 0.8,
      topP: 0.9,
    }
  });
  return response.text;
};

export const transcribeSleepTalk = async (base64Audio: string, mimeType: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    // Updated: Wrapped parts in a Content object to follow official SDK guidelines
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Audio
          }
        },
        { text: "转录这段音频中的梦话。只关注说话的内容。如果只是噪音或沉默，请回答“未检测到清晰语音”。输出要简洁直接。请用中文转录。" }
      ]
    }
  });
  return response.text;
};

export const reconstructDream = async (description: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `根据这段梦话描述，创作一幅专业、空灵且梦幻的数字插画： "${description}"。艺术风格应柔和、高端且富有魔力，使用深蓝色、紫色和温暖的光泽。它看起来应该像视觉叙事的杰作，超 surreal 且令人舒适。` }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  // Extract generated image from candidates by iterating through parts
  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
