import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeIssue(image: string, context: { category: string, description: string, lat: number, lng: number, address_description?: string }) {
  try {
    const base64Data = image.split(",")[1] || image;
    
    const prompt = `You are a civic infrastructure AI analyst. Analyze this image of a reported issue. 
    Context: Category: ${context.category}, Description: ${context.description}, Location: ${context.address_description || 'No landmark provided'}, Lat: ${context.lat}, Lng: ${context.lng}.
    Return ONLY valid JSON with no markdown, no explanation:
    {
      "issue_type": "string (specific type of damage)",
      "severity_score": number, 
      "escalation_risk": "string (LOW | MEDIUM | HIGH)",
      "recommended_department": "string",
      "predicted_days_to_critical": number,
      "confidence": "string (percentage)",
      "brief_analysis": "string (one sentence)"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: prompt },
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/jpeg"
          }
        }
      ]
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    // Clean up potential markdown formatting if Gemini adds it despite instructions
    const cleanJson = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleanJson);
  } catch (error) {
    console.error("Gemini frontend analysis failed:", error);
    throw error;
  }
}
