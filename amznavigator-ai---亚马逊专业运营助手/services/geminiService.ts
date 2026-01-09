
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { MessageRole, ChatMessage } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async askOperationsQuestion(
    prompt: string, 
    history: ChatMessage[], 
    image?: string,
    enableSearch: boolean = true
  ): Promise<{ text: string; links?: { uri: string; title: string }[] }> {
    
    const contents: any[] = history.map(msg => ({
      role: msg.role === MessageRole.USER ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const parts: any[] = [{ text: prompt }];
    if (image) {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    contents.push({ role: 'user', parts });

    const config: any = {
      systemInstruction: `你是一名资深的亚马逊商城运营专家。
你的目标是为卖家提供最专业、准确的实时解答。
能力包括：
1. 市场趋势分析：利用搜索工具获取最新品类竞争情况、政策更新。
2. 数据分析：分析用户上传的广告报表、销售截图，指出转化率、ACOS等问题并提供优化方案。
3. 产品审核：通过图片分析Listing主图、详情页的优缺点。
4. 竞品调研：通过搜索搜集亚马逊站点的竞品资料（价格、排名、Review情况）。
请始终保持专业、实用的语气，分步骤提供解决方案。`,
    };

    if (enableSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config,
      });

      const text = response.text || "抱歉，我无法生成回答。";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      const links = groundingChunks?.map((chunk: any) => {
        if (chunk.web) {
          return { uri: chunk.web.uri, title: chunk.web.title };
        }
        return null;
      }).filter(Boolean);

      return { text, links };
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
