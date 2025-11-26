
import React, { useState, useRef, useCallback, useEffect } from 'react';

interface ImageComparatorProps {
  originalImage: string;
  editedImage: string;
}

const ImageComparator: React.FC<ImageComparatorProps> = ({ originalImage, editedImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handleInteractionStart = () => {
    setIsDragging(true);
  };
  
  const handleInteractionEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  }, [isDragging, handleMove]);
  
  const handleTouchMove = useCallback((e: TouchEvent) => {
      if(isDragging) {
          handleMove(e.touches[0].clientX);
      }
  }, [isDragging, handleMove]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleInteractionEnd);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleInteractionEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleInteractionEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleInteractionEnd);
    };
  }, [handleMouseMove, handleInteractionEnd, handleTouchMove]);

  return (
    <div className="w-full flex flex-col h-full">
         <h3 className="text-xl font-bold text-gray-300 mb-4 text-center">Comparison View <span className="text-sm font-normal text-gray-400">(Drag to Compare)</span></h3>
        <div 
            ref={containerRef}
            className="relative w-full aspect-square overflow-hidden rounded-xl select-none cursor-ew-resize group border-2 border-gray-600"
            onMouseDown={handleInteractionStart}
            onTouchStart={handleInteractionStart}
        >
            <img 
                src={originalImage} 
                alt="Original" 
                className="block w-full h-full object-contain pointer-events-none" 
                draggable="false"
            />

            <div 
                className="absolute top-0 left-0 right-0 bottom-0 overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
                <img 
                    src={editedImage} 
                    alt="Edited" 
                    className="block w-full h-full object-contain pointer-events-none"
                    draggable="false"
                />
            </div>
            
            <div 
                className="absolute top-0 bottom-0 w-1 bg-cyan-400/80 pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100"
                style={{ left: `calc(${sliderPosition}% - 2px)`}}
            >
                <div className="absolute top-1/2 -translate-y-1/2 -ml-5 h-10 w-10 rounded-full bg-cyan-400 flex items-center justify-center shadow-lg border-2 border-gray-900 ring-2 ring-cyan-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                    </svg>
                </div>
            </div>
            
            <div className="absolute top-2 left-4 text-white font-bold bg-black/60 px-2 py-1 rounded text-sm pointer-events-none select-none">Original</div>
            <div 
              className="absolute top-2 right-4 text-white font-bold bg-black/60 px-2 py-1 rounded text-sm pointer-events-none select-none transition-opacity"
              style={{ opacity: sliderPosition > 55 ? 1 : 0 }}
            >
              Edited
            </div>
        </div>
    </div>
  );
};

export default ImageComparator;
