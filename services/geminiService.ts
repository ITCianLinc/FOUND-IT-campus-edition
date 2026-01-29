
import { GoogleGenAI, Type } from "@google/genai";
import { Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export async function analyzeItemImage(base64Image: string): Promise<{
  title: string;
  description: string;
  category: Category;
}> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(",")[1] || base64Image,
              mimeType: "image/jpeg",
            },
          },
          {
            text: "Identify this lost/found item. Provide a short catchy title, a clear description, and pick the best category from: ID/Cards, Electronics, Books/Notes, Clothing, Keys, Other. Return the response in JSON format.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["title", "description", "category"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Simple mapping to ensure valid Category enum value
    let detectedCategory = Category.OTHER;
    const catMap: Record<string, Category> = {
      'ID/Cards': Category.ID_CARDS,
      'Electronics': Category.ELECTRONICS,
      'Books/Notes': Category.BOOKS,
      'Clothing': Category.CLOTHING,
      'Keys': Category.KEYS,
      'Other': Category.OTHER
    };
    
    if (result.category && catMap[result.category]) {
      detectedCategory = catMap[result.category];
    }

    return {
      title: result.title || "Unidentified Item",
      description: result.description || "",
      category: detectedCategory,
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      title: "",
      description: "",
      category: Category.OTHER,
    };
  }
}
