
import React from 'react';

interface VideoResultProps {
    src: string;
}

export const VideoResult: React.FC<VideoResultProps> = ({ src }) => (
    <div className="w-full">
        <video
            src={src}
            controls
            autoPlay
            loop
            muted
            className="w-full rounded-lg shadow-2xl shadow-black/50"
        >
            Your browser does not support the video tag.
        </video>
    </div>
);
