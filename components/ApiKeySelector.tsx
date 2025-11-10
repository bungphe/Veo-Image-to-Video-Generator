
import React from 'react';

interface ApiKeySelectorProps {
    onSelectKey: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => (
    <div className="w-full max-w-md mx-auto text-center bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">API Key Required</h2>
        <p className="text-gray-300 mb-6">
            To use the Veo video generation models, you must select an API key. Your key is used only for the requests you make.
        </p>
        <button
            onClick={onSelectKey}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-opacity-75"
        >
            Select Your API Key
        </button>
        <p className="text-xs text-gray-500 mt-4">
            For more information on billing, please visit the{' '}
            <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-cyan-500 hover:underline">
                official documentation
            </a>.
        </p>
    </div>
);
