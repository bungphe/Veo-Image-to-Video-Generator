
import React from 'react';

interface LoadingIndicatorProps {
    message: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ message }) => (
    <div className="text-center p-4">
        <div className="w-12 h-12 border-4 border-cyan-400 border-dashed rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-gray-300">{message}</p>
    </div>
);
