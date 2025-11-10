
import React, { useState, useEffect, useCallback } from 'react';
import { generateVideoFromImage } from './services/geminiService';
import { ApiKeySelector } from './components/ApiKeySelector';
import { ImageUploader } from './components/ImageUploader';
import { VideoGeneratorForm } from './components/VideoGeneratorForm';
import { LoadingIndicator } from './components/LoadingIndicator';
import { VideoResult } from './components/VideoResult';

// Fix: Define the AIStudio interface and use it for the global window object.
// This resolves the TypeScript error indicating that subsequent declarations of
// 'aistudio' must have the same type, by using a named interface as expected.
interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
}

declare global {
    interface Window {
        aistudio: AIStudio;
    }
}

const App: React.FC = () => {
    const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);
    const [checkingApiKey, setCheckingApiKey] = useState<boolean>(true);

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('An epic cinematic shot');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const checkKey = async () => {
            if (window.aistudio) {
                setCheckingApiKey(true);
                const hasKey = await window.aistudio.hasSelectedApiKey();
                setApiKeySelected(hasKey);
                setCheckingApiKey(false);
            } else {
                 setCheckingApiKey(false);
                 console.warn("aistudio context not available. API key selection will be skipped.");
                 setApiKeySelected(true); // Proceed without key check if context is missing
            }
        };
        checkKey();
    }, []);

    const handleSelectKey = async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            setApiKeySelected(true);
        }
    };

    const handleImageChange = (file: File) => {
        setImageFile(file);
        setGeneratedVideoUrl(null);
        setError(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(URL.createObjectURL(file));
    };

    const fileToBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                resolve(result.split(',')[1]); // Remove the data URI prefix
            };
            reader.onerror = (error) => reject(error);
        });

    const handleGenerate = useCallback(async () => {
        if (!imageFile) {
            setError('Please upload an image first.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);

        try {
            const base64Image = await fileToBase64(imageFile);
            const videoUrl = await generateVideoFromImage(
                prompt,
                base64Image,
                imageFile.type,
                aspectRatio,
                (message) => setLoadingMessage(message)
            );
            setGeneratedVideoUrl(videoUrl);
        } catch (err: any) {
            if (err.message === "API_KEY_INVALID") {
                setError("Your API key appears to be invalid. Please select a new one.");
                setApiKeySelected(false);
            } else {
                setError(err.message || 'An unknown error occurred during video generation.');
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [imageFile, prompt, aspectRatio]);

    const renderContent = () => {
        if (checkingApiKey) {
            return <LoadingIndicator message="Checking API Key..." />;
        }

        if (!apiKeySelected) {
            return <ApiKeySelector onSelectKey={handleSelectKey} />;
        }

        return (
            <div className="w-full max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="flex flex-col space-y-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700">
                    <h2 className="text-2xl font-bold text-cyan-400">1. Upload Your Image</h2>
                    <ImageUploader onImageChange={handleImageChange} />
                    
                    <h2 className="text-2xl font-bold text-cyan-400 pt-4">2. Configure Video</h2>
                    <VideoGeneratorForm
                        prompt={prompt}
                        setPrompt={setPrompt}
                        aspectRatio={aspectRatio}
                        setAspectRatio={setAspectRatio}
                        isLoading={isLoading}
                        onGenerate={handleGenerate}
                        isImageUploaded={!!imageFile}
                    />
                </div>
                
                <div className="flex flex-col items-center justify-center bg-gray-800/50 p-6 rounded-2xl border border-gray-700 min-h-[400px] lg:min-h-0">
                    <h2 className="text-2xl font-bold text-cyan-400 mb-4 self-start">3. Result</h2>
                    {isLoading && <LoadingIndicator message={loadingMessage} />}
                    {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</div>}
                    {generatedVideoUrl && <VideoResult src={generatedVideoUrl} />}
                    {!isLoading && !generatedVideoUrl && previewUrl && (
                        <div className="w-full">
                            <p className="text-gray-400 mb-2">Image Preview:</p>
                            <img src={previewUrl} alt="Preview" className="max-w-full max-h-[50vh] rounded-lg object-contain" />
                        </div>
                    )}
                    {!isLoading && !generatedVideoUrl && !previewUrl && !error && (
                         <div className="text-center text-gray-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            <p className="mt-2">Your generated video will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <main className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4">
             <div className="text-center my-8">
                <h1 className="text-4xl md:text-5xl font-extrabold">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                        Veo Image-to-Video Generator
                    </span>
                </h1>
                <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
                    Bring your static images to life. Upload a photo, write a prompt, and let Gemini's Veo model create a stunning video.
                </p>
            </div>
            {renderContent()}
        </main>
    );
};

export default App;