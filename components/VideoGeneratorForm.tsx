
import React from 'react';

interface VideoGeneratorFormProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
    aspectRatio: '16:9' | '9:16';
    setAspectRatio: (ratio: '16:9' | '9:16') => void;
    isLoading: boolean;
    onGenerate: () => void;
    isImageUploaded: boolean;
}

export const VideoGeneratorForm: React.FC<VideoGeneratorFormProps> = ({
    prompt,
    setPrompt,
    aspectRatio,
    setAspectRatio,
    isLoading,
    onGenerate,
    isImageUploaded
}) => {
    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">Prompt</label>
                <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={3}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-gray-100 focus:ring-cyan-500 focus:border-cyan-500"
                    placeholder="e.g., A cinematic shot of a futuristic city at night"
                />
            </div>

            <div>
                 <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
                 <div className="flex space-x-2">
                     {(['16:9', '9:16'] as const).map((ratio) => (
                        <button
                            key={ratio}
                            type="button"
                            onClick={() => setAspectRatio(ratio)}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-semibold transition-colors ${
                                aspectRatio === ratio
                                    ? 'bg-cyan-500 text-white'
                                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                            }`}
                        >
                           {ratio} {ratio === '16:9' ? '(Landscape)' : '(Portrait)'}
                        </button>
                    ))}
                 </div>
            </div>

            <button
                onClick={onGenerate}
                disabled={isLoading || !isImageUploaded}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {isLoading ? 'Generating...' : 'Generate Video'}
                {isLoading && (
                    <svg className="animate-spin -mr-1 ml-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                )}
            </button>
            {!isImageUploaded && <p className="text-xs text-center text-yellow-400">Please upload an image to enable generation.</p>}
        </div>
    );
};
