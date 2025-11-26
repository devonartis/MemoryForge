import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';

// It is assumed that process.env.API_KEY is available in the execution environment.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might show a more user-friendly error or disable functionality.
  // For this context, throwing an error is sufficient to indicate a configuration problem.
  console.error("API_KEY environment variable is not set. Please ensure it is configured.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY as string });

const addWatermark = (dataUrl: string, text: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Could not get canvas context'));
            }

            // Draw the original image
            ctx.drawImage(img, 0, 0);

            // Style the watermark
            const fontSize = Math.max(16, Math.min(img.width / 35, img.height / 35));
            ctx.font = `bold ${fontSize}px "Arial", sans-serif`;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            
            // Add a subtle shadow for better readability
            ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
            ctx.shadowBlur = 5;
            ctx.shadowOffsetX = 1;
            ctx.shadowOffsetY = 1;

            // Draw the text on the bottom right corner
            const margin = fontSize * 0.75;
            ctx.fillText(text, canvas.width - margin, canvas.height - margin);

            // Resolve with the new data URL
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => {
            reject(new Error('Failed to load image for watermarking.'));
        };
        img.src = dataUrl;
    });
};


const generateImageFromPrompt = async (imageFile: File, prompt: string, numberOfImages: number): Promise<string[]> => {
    try {
        const base64Data = await fileToBase64(imageFile);
        const mimeType = imageFile.type;

        // Create an array of promises, one for each image generation request, to run them in parallel.
        const generationPromises: Promise<GenerateContentResponse>[] = Array.from({ length: numberOfImages }).map(() => 
            ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [
                        { inlineData: { data: base64Data, mimeType: mimeType } },
                        { text: prompt },
                    ],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                    // candidateCount is omitted, as this model only supports 1.
                },
            })
        );

        const responses = await Promise.all(generationPromises);
        
        const imageUrlsPromises = responses.map(async (response) => {
            if (!response.candidates || response.candidates.length === 0) {
                const safetyFeedback = response.promptFeedback;
                if (safetyFeedback?.blockReason) {
                    console.warn(`Image generation blocked due to safety reasons: ${safetyFeedback.blockReason}.`);
                } else {
                    console.warn("A generation request resulted in no image candidates.");
                }
                return null;
            }

            const candidate = response.candidates[0];
            const imagePart = candidate.content?.parts?.find(part => part.inlineData);
            if (imagePart && imagePart.inlineData) {
                const base64ImageBytes = imagePart.inlineData.data;
                const responseMimeType = imagePart.inlineData.mimeType || 'image/png';
                const originalDataUrl = `data:${responseMimeType};base64,${base64ImageBytes}`;
                return await addWatermark(originalDataUrl, 'divine images');
            }
            return null;
        });

        const imageUrls = await Promise.all(imageUrlsPromises);
        const filteredUrls = imageUrls.filter((url): url is string => url !== null);

        if (filteredUrls.length === 0) {
            throw new Error("The model did not return any valid images. This could be due to safety filters or a content policy violation.");
        }

        return filteredUrls;

    } catch (error) {
        console.error("Error during Gemini image generation:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate image: ${error.message}`);
        }
        throw new Error("An unknown error occurred during image generation.");
    }
};

export const editImageWithGemini = async (imageFile: File, prompt: string, numberOfImages: number): Promise<string[]> => {
    return generateImageFromPrompt(imageFile, prompt, numberOfImages);
};

export const upscaleImageWithGemini = async (imageFile: File): Promise<string> => {
    const upscalePrompt = "Upscale this image to a higher resolution, enhancing details and improving sharpness without adding new elements. Make the image look like a 4K high-resolution photograph.";
    const results = await generateImageFromPrompt(imageFile, upscalePrompt, 1);
    if (results.length === 0) {
        throw new Error("Upscaling failed to produce an image.");
    }
    return results[0];
};

export const analyzeImageWithGemini = async (imageFile: File): Promise<string> => {
    try {
        const base64Data = await fileToBase64(imageFile);
        const mimeType = imageFile.type;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    {
                        text: "Analyze this image in detail. Describe the main subject, the setting, colors, composition, and any notable elements or emotional tone."
                    },
                    {
                        inlineData: {
                            data: base64Data,
                            mimeType: mimeType,
                        },
                    },
                ],
            },
        });

        return response.text;
    } catch (error) {
        console.error("Error analyzing image with Gemini:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to analyze image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while analyzing the image.");
    }
};

export const enhancePromptWithGemini = async (currentPrompt: string): Promise<string> => {
    if (!currentPrompt.trim()) {
        return currentPrompt;
    }

    try {
        const systemInstruction = `You are a creative assistant for an advanced AI photo editing application. Your task is to take a user's prompt and enhance it to be more descriptive, evocative, and detailed. The goal is to produce a better instruction for the AI image model. 
- Keep the user's original intent. If they say "make it vintage," don't change it to "make it futuristic."
- Add details about lighting, texture, color grading, and mood.
- Do not add any conversational text or markdown. Respond ONLY with the enhanced prompt.
- If the prompt is already very detailed, you can refine it slightly or return it as is.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [{ text: `User's prompt: "${currentPrompt}"` }]
            },
            config: {
                systemInstruction,
            },
        });
        
        // Clean up the response to remove potential markdown or quotes
        let enhancedPrompt = response.text.trim();
        if (enhancedPrompt.startsWith('"') && enhancedPrompt.endsWith('"')) {
            enhancedPrompt = enhancedPrompt.substring(1, enhancedPrompt.length - 1);
        }
        return enhancedPrompt;

    } catch (error) {
        console.error("Error enhancing prompt with Gemini:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to enhance prompt: ${error.message}`);
        }
        throw new Error("An unknown error occurred while enhancing the prompt.");
    }
};