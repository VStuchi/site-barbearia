
import { GoogleGenAI } from "@google/genai";

// Fix: Strictly follow initialization guidelines and ensure correct property access for generated text.
export const generateServiceDescription = async (serviceName: string, tone: string = "professional") => {
    // API key must be obtained exclusively from the environment variable process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const response = await ai.models.generateContent({
            // Recommended model for basic text tasks
            model: 'gemini-3-flash-preview',
            contents: `Write a short, catchy, 2-sentence description for a barbershop service named "${serviceName}". Tone: ${tone}. Portuguese language.`,
        });
        // Accessing .text as a property as per latest SDK guidelines
        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        throw error;
    }
};

// Fix: Upgrade to gemini-3-pro-preview for strategic analysis and follow initialization rules.
export const analyzeAppointmentTrend = async (appointments: any[]) => {
    // API key must be obtained exclusively from the environment variable process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const dataSummary = JSON.stringify(appointments.slice(0, 10)); 
        const response = await ai.models.generateContent({
            // Recommended model for complex text tasks and strategic reasoning
            model: 'gemini-3-pro-preview',
            contents: `Analyze these appointments and give 1 strategic insight for the barbershop owner in Portuguese: ${dataSummary}`,
        });
        // Accessing .text as a property
        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Could not generate insight.";
    }
};
