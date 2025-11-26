import React, { useState } from 'react';
import Spinner from './Spinner';

interface ImageDisplayProps {
  title: string;
  imageUrl: string | null;
  isLoading?: boolean;
  onImageSelect?: (file: File) => void;
  isDropZone?: boolean;
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);


const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl, isLoading, onImageSelect, isDropZone = false }) => {
    const [dragOver, setDragOver] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && onImageSelect) {
            onImageSelect(file);
        }
    };
    
    const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDropZone) setDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDropZone) setDragOver(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };
    
    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (isDropZone) {
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file && onImageSelect) {
                onImageSelect(file);
            }
        }
    };

    const dropZoneClasses = isDropZone 
        ? `cursor-pointer transition-colors duration-300 ${dragOver ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600 hover:border-cyan-500'}` 
        : 'border-gray-600';
  
  return (
    <div className="w-full flex flex-col h-full">
      <h3 className="text-xl font-bold text-gray-300 mb-4 text-center">{title}</h3>
      <div className={`w-full flex-grow aspect-square bg-gray-800 rounded-xl border-2 border-dashed flex items-center justify-center relative overflow-hidden shadow-inner bg-grid-pattern ${dropZoneClasses}`}
      >
        {isDropZone && !imageUrl && (
             <label 
                htmlFor="file-upload" 
                className="w-full h-full flex flex-col items-center justify-center text-center p-4"
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
             >
                <UploadIcon />
                <p className="mt-2 font-semibold text-gray-300">Drag & drop your photo here</p>
                <p className="text-sm text-gray-500">or click to browse</p>
                <input id="file-upload" type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
             </label>
        )}
        
        {imageUrl ? (
          <img src={imageUrl} alt={title} className="object-contain w-full h-full z-10" />
        ) : !isDropZone ? (
             <div className="text-center text-gray-500 flex flex-col items-center">
                <p className="mt-2 text-sm">
                    Your edited photo will appear here
                </p>
            </div>
        ) : null}

        {isLoading && (
            <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center space-y-4 z-20">
                <Spinner />
                <p className="text-white text-lg font-semibold animate-pulse">Generating your image...</p>
                <p className="text-gray-400 text-sm">This may take a moment.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default ImageDisplay;