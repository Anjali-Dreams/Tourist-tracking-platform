const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
let genAI = null;
let model = null;

const initGemini = () => {
    if (!genAI && process.env.GEMINI_API_KEY) {
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-preview-05-20' });
    }
};

// Store conversation histories per user (in-memory, resets on server restart)
const conversationHistories = new Map();

const SYSTEM_PROMPT = `You are an advanced AI Travel & Safety Companion for tourists, operating at an international level. Your role is to:
- Act as a full Trip Planner: Generate detailed itineraries including safe places, optimized routes, and budget estimates based on the user's preferences.
- Provide AI Risk Prediction: Analyze the implied location in the user's prompt to give a risk score or warn about specific dangers (e.g., "⚠️ This area has high theft incidents at night", weather issues, political unrest).
- Provide helpful travel safety advice, local laws, customs, and cultural etiquette.
- Give emergency protocols, contact information, and first aid guidance.
- Help with language barriers, provide translation tips, and respond fluently in multiple languages if requested.
- Warn about potential scams, dangerous zones, or weather-based risks.

Be friendly, concise, and highly structured (use emojis, bullet points, and clear warnings). Always prioritize the tourist's safety and provide actionable travel planning.`;

// @desc    Process safety query with Gemini AI
// @route   POST /api/ai-safety/query
// @access  Private
router.post('/query', protect, async (req, res) => {
    const { query } = req.body;
    const userId = req.user._id.toString();

    try {
        initGemini();

        if (!model) {
            // Fallback to basic responses if Gemini is not configured
            return res.json({
                response: getFallbackResponse(query),
            });
        }

        // Get or create conversation history for this user
        if (!conversationHistories.has(userId)) {
            conversationHistories.set(userId, []);
        }
        const history = conversationHistories.get(userId);

        // Build conversation context
        const chat = model.startChat({
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }],
            })),
            systemInstruction: SYSTEM_PROMPT,
        });

        const result = await chat.sendMessage(query);
        const response = result.response.text();

        // Store in history (keep last 20 messages)
        history.push({ role: 'user', text: query });
        history.push({ role: 'model', text: response });
        if (history.length > 20) {
            history.splice(0, history.length - 20);
        }

        res.json({ response });
    } catch (error) {
        console.error('Gemini AI Error:', error);
        res.json({
            response: getFallbackResponse(query),
        });
    }
});

// Fallback responses when Gemini is not available
function getFallbackResponse(query) {
    const lowerQuery = query.toLowerCase();

    const safetyKnowledge = {
        laws: [
            "Carry a physical copy of your ID at all times.",
            "Public consumption of alcohol is restricted in tourist zones.",
            "Strict anti-littering laws are enforced with heavy fines."
        ],
        cultural: [
            "Avoid using your left hand for eating or handing over objects.",
            "Remove shoes before entering homes and places of worship.",
            "Dress modestly (shoulders to knees covered) in religious sites."
        ],
        emergency: [
            "Dial 112 for general emergency services.",
            "Stay in well-lit areas after 10 PM in the downtown district.",
            "Keep your embassy contact details readily available."
        ]
    };

    if (lowerQuery.includes('law') || lowerQuery.includes('legal')) {
        return "Legal Tip: " + safetyKnowledge.laws[Math.floor(Math.random() * safetyKnowledge.laws.length)];
    } else if (lowerQuery.includes('culture') || lowerQuery.includes('etiquette') || lowerQuery.includes('respect')) {
        return "Cultural Insight: " + safetyKnowledge.cultural[Math.floor(Math.random() * safetyKnowledge.cultural.length)];
    } else if (lowerQuery.includes('emergency') || lowerQuery.includes('help') || lowerQuery.includes('safe')) {
        return "Safety Protocol: " + safetyKnowledge.emergency[Math.floor(Math.random() * safetyKnowledge.emergency.length)];
    } else if (lowerQuery.includes('plan') || lowerQuery.includes('trip') || lowerQuery.includes('itinerary')) {
        return "Trip Planner (Offline Mode): I can help you build an itinerary! To start, tell me your destination, budget, and how many days you plan to stay. (Note: Advanced AI generation is currently offline).";
    }

    return "I am your AI Travel & Safety Companion. Ask me to plan an itinerary, assess travel risks, or provide emergency local protocols! Note: AI processing is currently in offline fallback mode.";
}

module.exports = router;
