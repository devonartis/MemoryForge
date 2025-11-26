import React, { useState, useCallback, useEffect } from 'react';
import ImageDisplay from './ImageDisplay';
import ImageComparator from './ImageComparator';
import Spinner from './Spinner';
import { editImageWithGemini, upscaleImageWithGemini, analyzeImageWithGemini, enhancePromptWithGemini } from '../services/geminiService';
import { fileToDataUrl, dataURLtoFile } from '../utils/fileUtils';

const DEFAULT_PROMPT = 'Restore this old photo, fix scratches, enhance colors, and improve clarity.';
const FILTERS = ['Sepia', 'Black & White', 'Vintage', 'Cinematic', 'Sharpen'];

const SingleEditor: React.FC = () => {
    const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [editedImageUrls, setEditedImageUrls] = useState<string[]>([]);
    const [selectedEditedImageUrl, setSelectedEditedImageUrl] = useState<string | null>(null);
    const [loadingAction, setLoadingAction] = useState<'edit' | 'upscale' | 'analyze' | null>(null);
    const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [numberOfImages, setNumberOfImages] = useState(1);
    const [viewMode, setViewMode] = useState<'editor' | 'comparator'>('editor');
    const [saveState, setSaveState] = useState<'idle' | 'saved'>('idle');

    useEffect(() => {
        try {
            const savedSession = localStorage.getItem('divineImagesSession');
            if (savedSession) {
                const parsed = JSON.parse(savedSession);
                if (parsed.originalImageUrl) {
                    const file = dataURLtoFile(parsed.originalImageUrl, 'saved-image.png');
                    setOriginalImageFile(file);
                    setOriginalImageUrl(parsed.originalImageUrl);
                    setEditedImageUrls(parsed.editedImageUrls || []);
                    setSelectedEditedImageUrl(parsed.selectedEditedImageUrl || null);
                    setPrompt(parsed.prompt || DEFAULT_PROMPT);
                    setNumberOfImages(parsed.numberOfImages || 1);
                }
            }
        } catch (e) {
            console.error("Failed to load session:", e);
            localStorage.removeItem('divineImagesSession');
        }
    }, []);

    const handleReset = useCallback(() => {
        setOriginalImageFile(null);
        setOriginalImageUrl(null);
        setEditedImageUrls([]);
        setSelectedEditedImageUrl(null);
        setAnalysis(null);
        setError(null);
        setPrompt('');
        setViewMode('editor');
        localStorage.removeItem('divineImagesSession');
    }, []);

    const handleImageSelect = useCallback(async (file: File) => {
        handleReset();
        try {
            const dataUrl = await fileToDataUrl(file);
            setOriginalImageFile(file);
            setOriginalImageUrl(dataUrl);
            setPrompt(DEFAULT_PROMPT);
        } catch (err) {
            console.error("Failed to process image file:", err);
            setError('Failed to read and process the selected image file.');
            handleReset();
        }
    }, [handleReset]);
    
    const handleSaveSession = useCallback(() => {
        if (!originalImageFile || !originalImageUrl) return;
        const session = {
            originalImageUrl,
            editedImageUrls,
            selectedEditedImageUrl,
            prompt,
            numberOfImages,
        };
        localStorage.setItem('divineImagesSession', JSON.stringify(session));
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 2000);
    }, [originalImageFile, originalImageUrl, editedImageUrls, selectedEditedImageUrl, prompt, numberOfImages]);

    const handleDownload = useCallback(() => {
        if (!selectedEditedImageUrl) return;
        const link = document.createElement('a');
        link.href = selectedEditedImageUrl;
        link.download = `divine-image-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [selectedEditedImageUrl]);

    const handleAction = useCallback(async (action: 'edit' | 'upscale' | 'analyze') => {
        if (!originalImageFile) {
            setError("Please select an image first.");
            return;
        }
        if (action === 'edit' && !prompt) {
            setError("Please enter a prompt to edit the image.");
            return;
        }

        setLoadingAction(action);
        setError(null);
        if(action !== 'analyze') setAnalysis(null);

        if (action === 'edit') {
             setEditedImageUrls([]);
             setSelectedEditedImageUrl(null);
        }

        try {
            if (action === 'edit') {
                const results = await editImageWithGemini(originalImageFile, prompt, numberOfImages);
                setEditedImageUrls(results);
                if (results.length > 0) setSelectedEditedImageUrl(results[0]);
            } else if (action === 'upscale') {
                const targetImageFile = selectedEditedImageUrl ? dataURLtoFile(selectedEditedImageUrl, 'edited.png') : originalImageFile;
                const result = await upscaleImageWithGemini(targetImageFile);
                setEditedImageUrls(prev => [...prev, result]);
                setSelectedEditedImageUrl(result);
            } else if (action === 'analyze') {
                const result = await analyzeImageWithGemini(originalImageFile);
                setAnalysis(result);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setLoadingAction(null);
        }
    }, [originalImageFile, prompt, numberOfImages, selectedEditedImageUrl]);
    
    const handleFilterClick = useCallback((filter: string) => {
        setPrompt(prev => {
            if (!prev.trim() || prev === DEFAULT_PROMPT) return filter;
            if (prev.endsWith('.') || prev.endsWith(',')) return `${prev} ${filter}`;
            return `${prev}, ${filter}`;
        });
    }, []);

    const handleEnhancePrompt = useCallback(async () => {
        if (!prompt) return;
        setIsEnhancingPrompt(true);
        setError(null);
        try {
            const enhancedPrompt = await enhancePromptWithGemini(prompt);
            setPrompt(enhancedPrompt);
        } catch (err) {
             setError(err instanceof Error ? err.message : 'An unknown error occurred during prompt enhancement.');
        } finally {
            setIsEnhancingPrompt(false);
        }
    }, [prompt]);

    const buttonDisabled = !!loadingAction || !originalImageFile;

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden">
            <aside className="w-full lg:w-96 bg-[#111827] p-6 overflow-y-auto border-r border-gray-700/50 flex flex-col">
                <div className="space-y-6 flex-grow">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                             <label htmlFor="prompt" className="block text-sm font-medium text-gray-300">
                               Your Creative Prompt
                            </label>
                             <button 
                                onClick={handleEnhancePrompt} 
                                disabled={buttonDisabled || !prompt || isEnhancingPrompt}
                                className="text-xs flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors font-semibold"
                                title="Use AI to make your prompt more detailed and effective"
                            >
                                {isEnhancingPrompt ? <><Spinner /> Enhancing...</> : '✨ Enhance with AI'}
                            </button>
                        </div>
                        <textarea id="prompt" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)}
                            className="w-full bg-gray-800/50 border border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            placeholder="e.g., 'Make the sky a vibrant sunset' or 'Add a majestic castle in the background'"
                            disabled={!originalImageFile} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Quick Filters</label>
                        <div className="flex flex-wrap gap-2">
                           {FILTERS.map(filter => (
                                <button key={filter} onClick={() => handleFilterClick(filter)} disabled={!originalImageFile}
                                    className="px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                    {filter}
                                </button>
                           ))}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="num-images" className="block text-sm font-medium text-gray-300 mb-2">
                            Number of Variations ({numberOfImages})
                        </label>
                         <input type="range" id="num-images" min="1" max="3" value={numberOfImages}
                            onChange={(e) => setNumberOfImages(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!originalImageFile} />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-3 pt-4 border-t border-gray-700/50">
                       <button onClick={() => handleAction('edit')} disabled={buttonDisabled || !prompt}
                            className="w-full flex items-center justify-center gap-2 bg-cyan-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-cyan-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed shadow-md shadow-cyan-600/20">
                            {loadingAction === 'edit' ? <Spinner /> : '✨ Apply Edit'}
                        </button>
                        <button onClick={() => handleAction('upscale')} disabled={buttonDisabled}
                             className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-teal-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed shadow-md shadow-teal-600/20">
                             {loadingAction === 'upscale' ? <Spinner /> : '🚀 Upscale & Enhance'}
                        </button>
                         <button onClick={() => handleAction('analyze')} disabled={buttonDisabled}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20">
                           {loadingAction === 'analyze' ? <Spinner /> : '🔍 Analyze Image'}
                        </button>
                    </div>

                    {analysis && (
                        <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg mt-4">
                            <h4 className="font-bold text-cyan-400 mb-2">Image Analysis:</h4>
                            <p className="text-sm text-gray-300 whitespace-pre-wrap">{analysis}</p>
                        </div>
                    )}
                </div>

                <div className="mt-6 border-t border-gray-700/50 pt-6 space-y-3">
                     <div className="grid grid-cols-2 gap-3">
                        <button onClick={handleSaveSession} disabled={!originalImageFile}
                            className={`w-full text-center text-sm py-2 rounded-lg transition-colors ${saveState === 'saved' ? 'bg-green-600' : 'bg-gray-700 hover:bg-gray-600'} disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed`}>
                           {saveState === 'saved' ? '✓ Saved!' : 'Save Session'}
                        </button>
                         <button onClick={handleDownload} disabled={!selectedEditedImageUrl}
                            className="w-full text-center text-sm py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed">
                            Download Image
                        </button>
                    </div>
                    <button onClick={handleReset} className="w-full text-center text-sm text-gray-400 hover:text-white transition-colors pt-2">
                        Start Over with a New Image
                    </button>
                </div>
            </aside>

            <main className="flex-1 p-6 md:p-10 overflow-y-auto bg-gray-800/30">
                {!originalImageUrl ? (
                     <div className="flex items-center justify-center h-full">
                        <div className="w-full max-w-2xl">
                             <ImageDisplay 
                                title="Upload Your Photo" 
                                imageUrl={null} 
                                onImageSelect={handleImageSelect}
                                isDropZone 
                            />
                        </div>
                     </div>
                ) : (
                    <div className="h-full flex flex-col">
                        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-6 text-sm">{error}</div>}

                        {editedImageUrls.length > 0 && (
                             <div className="mb-6 flex justify-center items-center gap-4">
                                <span className="text-sm text-gray-400">View Mode:</span>
                                <div className="flex rounded-lg bg-gray-700 p-1">
                                    <button onClick={() => setViewMode('editor')} className={`px-4 py-1 text-sm rounded-md transition-colors ${viewMode === 'editor' ? 'bg-cyan-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>Editor</button>
                                    <button onClick={() => setViewMode('comparator')} className={`px-4 py-1 text-sm rounded-md transition-colors ${viewMode === 'comparator' ? 'bg-cyan-600 text-white' : 'text-gray-300 hover:bg-gray-600'}`}>Compare</button>
                                </div>
                            </div>
                        )}
                       
                        {viewMode === 'comparator' && originalImageUrl && selectedEditedImageUrl ? (
                             <ImageComparator originalImage={originalImageUrl} editedImage={selectedEditedImageUrl} />
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-grow">
                                <ImageDisplay title="Original" imageUrl={originalImageUrl} />
                                <ImageDisplay title="Edited" imageUrl={selectedEditedImageUrl} isLoading={loadingAction === 'edit' || loadingAction === 'upscale'} />
                            </div>
                        )}
                        
                        {editedImageUrls.length > 1 && (
                             <div className="mt-8">
                                <h4 className="text-lg font-semibold text-center mb-4 text-gray-300">Generated Variations</h4>
                                <div className="flex justify-center gap-4 flex-wrap">
                                    {editedImageUrls.map((url, index) => (
                                        <div key={index} className={`w-24 h-24 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${selectedEditedImageUrl === url ? 'border-cyan-400 scale-105' : 'border-gray-600 hover:border-gray-400'}`} onClick={() => setSelectedEditedImageUrl(url)}>
                                            <img src={url} alt={`Variation ${index + 1}`} className="w-full h-full object-cover" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default SingleEditor;