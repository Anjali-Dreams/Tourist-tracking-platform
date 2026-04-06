require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-preview-05-20' });

async function test() {
    try {
        const prompt = `You are a world-class travel expert. The user is searching for: "Bali".
        Return a strict JSON array containing exactly 4 of the most important and major places to visit near "Bali".
        Each object in the array MUST have the exact following structure:
        {
          "id": 1,
          "title": "Name of the place",
          "type": "Adventure",
          "description": "A compelling 2-sentence description.",
          "cost": "Average cost estimation",
          "facilities": ["Wifi", "Food"],
          "itinerary": ["A", "B", "C"],
          "popularity": 95
        }
        DO NOT include any Markdown formatting like \`\`\`json. Return ONLY raw JSON array.`;

        console.log("Generating...");
        const result = await model.generateContent(prompt);
        console.log("Generated:", result.response.text());
    } catch (e) {
        console.error("ERROR:", e);
    }
}
test();
