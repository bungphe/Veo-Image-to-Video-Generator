
import { GoogleGenAI } from "@google/genai";

// This custom error type helps differentiate API key errors from other errors.
class ApiKeyError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ApiKeyError";
    }
}

export const generateVideoFromImage = async (
    prompt: string,
    imageBase64: string,
    mimeType: string,
    aspectRatio: '16:9' | '9:16',
    onProgressUpdate: (message: string) => void
): Promise<string> => {
    // A new instance is created for each call to ensure the latest API key is used.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    onProgressUpdate("🚀 Starting video generation...");
    
    let operation;
    try {
        operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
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
    } catch(e: any) {
        if (e.message?.includes("API_KEY")) {
             throw new ApiKeyError("API_KEY_INVALID");
        }
        throw e;
    }


    onProgressUpdate("⏳ Operation initiated. Polling for results... This can take a few minutes.");

    let pollCount = 0;
    while (!operation.done) {
        pollCount++;
        await new Promise(resolve => setTimeout(resolve, 10000));
        onProgressUpdate(`Still working... (Checked ${pollCount} time${pollCount > 1 ? 's' : ''})`);

        try {
            operation = await ai.operations.getVideosOperation({ operation: operation });
        } catch (error: any) {
            if (error.message && error.message.includes("Requested entity was not found.")) {
                throw new ApiKeyError("API_KEY_INVALID");
            }
            throw error;
        }
    }

    onProgressUpdate("✅ Generation complete! Downloading video...");

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Failed to get video download link from the operation response.");
    }

    const videoUrlWithKey = `${downloadLink}&key=${process.env.API_KEY}`;
    
    try {
        const response = await fetch(videoUrlWithKey);
        if (!response.ok) {
            throw new Error(`Failed to download video: ${response.statusText}`);
        }
        const videoBlob = await response.blob();
        const videoObjectUrl = URL.createObjectURL(videoBlob);
        onProgressUpdate("🎉 Video ready!");
        return videoObjectUrl;
    } catch (error) {
        console.error("Error fetching video blob:", error);
        throw new Error("Failed to process the final video file.");
    }
};
