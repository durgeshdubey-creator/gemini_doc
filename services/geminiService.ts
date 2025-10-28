

import { GoogleGenAI, Content } from "@google/genai";
// Fix: Added .ts extension to import path.
import { UploadedFile, ChatMessage } from "../types.ts";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const getModelForText = () => {
    return 'gemini-2.5-pro';
};

const getModelForVision = () => {
    return 'gemini-2.5-flash';
}

const base64Encode = (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

const fileToGenerativePart = async (file: UploadedFile) => {
    if (!file.previewUrl) {
        throw new Error("File preview URL is missing");
    }
    const response = await fetch(file.previewUrl);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const base64Data = base64Encode(arrayBuffer);

    return {
        inlineData: {
            mimeType: file.type,
            data: base64Data,
        },
    };
};


export const continueChat = async (
    documentContent: string, 
    chatHistory: ChatMessage[],
    uploadedFiles: UploadedFile[]
): Promise<string> => {
    
    try {
        const imageFiles = uploadedFiles.filter(f => f.type.startsWith('image/'));
        const model = imageFiles.length > 0 ? getModelForVision() : getModelForText();
        
        const imageParts = await Promise.all(
            imageFiles.map(fileToGenerativePart)
        );

        // Fix: Explicitly type `history` as `Content[]` to ensure `parts` is `Part[]`, allowing multimodal content.
        const history: Content[] = chatHistory.map(message => ({
            role: message.role,
            parts: [{ text: message.content }]
        }));

        // Add image parts to the last user message if they exist
        const lastMessage = history[history.length - 1];
        if (lastMessage.role === 'user' && imageParts.length > 0) {
            if (Array.isArray(lastMessage.parts)) {
                lastMessage.parts.push(...imageParts);
            }
        }
        
        const response = await ai.models.generateContent({
            model,
            contents: history,
            config: {
                systemInstruction: `You are an AI assistant for a documentation tool. Your role is to answer questions based on the document provided. If relevant, also consider any attached images. If the answer is not in the document or images, say so. Here is the document:\n\n---\n${documentContent}\n---`,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "An error occurred while communicating with the AI. Please try again.";
    }
};