import React, { useState, useCallback } from 'react';
import JSZip from 'jszip';
import saveAs from 'file-saver';
import { fileToDataUrl } from '../utils/fileUtils';
import { editImageWithGemini } from '../services/geminiService';
import Spinner from './Spinner';

const FILTERS = ['Sepia', 'Black & White', 'Vintage', 'Cinematic', 'Sharpen'];

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

interface BatchImage {
  id: string;
  file: File;
  originalUrl: string;
  editedUrl: string | null;
  status: 'pending' | 'processing' | 'done' | 'error';
  error?: string;
}

const BatchEditor: React.FC = () => {
    const [images, setImages] = useState<BatchImage[]>([]);
    const [prompt, setPrompt] = useState('Restore this old photo, fix scratches and color, and improve clarity.');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragOver, setDragOver] = useState(false);

    const handleFileSelect = useCallback(async (files: FileList | null) => {
        if (!files) return;
        const newImages: BatchImage[] = [];
        for (const file of Array.from(files)) {
            if (file.type.startsWith('image/')) {
                const url = await fileToDataUrl(file);
                newImages.push({
                    id: `${file.name}-${file.lastModified}`,
                    file: file,
                    originalUrl: url,
                    editedUrl: null,
                    status: 'pending',
                });
            }
        }
        setImages(prev => [...prev, ...newImages]);
    }, []);

    const handleProcessBatch = async () => {
        if (!prompt || images.length === 0) {
            setError("Please upload images and provide a prompt.");
            return;
        }
        setIsProcessing(true);
        setError(null);

        for (const image of images) {
            if (image.status === 'done') continue;

            setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'processing' } : img));
            try {
                const [editedUrl] = await editImageWithGemini(image.file, prompt, 1);
                setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'done', editedUrl } : img));
            } catch (err) {
                 const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
                 setImages(prev => prev.map(img => img.id === image.id ? { ...img, status: 'error', error: errorMessage } : img));
            }
        }
        setIsProcessing(false);
    };

    const handleDownloadAll = async () => {
        const zip = new JSZip();
        const editedImages = images.filter(img => img.status === 'done' && img.editedUrl);

        if (editedImages.length === 0) return;
        
        for (const image of editedImages) {
            const response = await fetch(image.editedUrl!);
            const blob = await response.blob();
            zip.file(`edited_${image.file.name}`, blob);
        }

        zip.generateAsync({ type: 'blob' }).then((content) => {
            saveAs(content, 'divine-images-batch.zip');
        });
    };
    
     const handleFilterClick = (filter: string) => {
        setPrompt(prev => `${prev}, ${filter}`);
    };

    const handleReset = () => {
        setImages([]);
        setIsProcessing(false);
        setError(null);
        setPrompt('Restore this old photo, fix scratches and color, and improve clarity.');
    };

    return (
        <div className="flex flex-col lg:flex-row h-full overflow-hidden">
            <aside className="w-full lg:w-96 bg-[#111827] p-6 overflow-y-auto border-r border-gray-700/50 flex flex-col">
                <div className="space-y-6 flex-grow">
                     <div>
                        <h2 className="text-xl font-bold text-gray-200">Batch Controls</h2>
                        <p className="text-sm text-gray-400 mt-1">Apply one edit to all your uploaded photos.</p>
                    </div>
                    <div>
                        <label htmlFor="batch-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                           Your Creative Prompt
                        </label>
                        <textarea id="batch-prompt" rows={4} value={prompt} onChange={(e) => setPrompt(e.target.value)}
                            className="w-full bg-gray-800/50 border border-gray-600 rounded-lg p-3 text-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                            placeholder="e.g., 'Convert to black and white, increase contrast'"
                         />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Quick Filters</label>
                        <div className="flex flex-wrap gap-2">
                           {FILTERS.map(filter => (
                                <button key={filter} onClick={() => handleFilterClick(filter)}
                                    className="px-3 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded-full transition-colors">
                                    {filter}
                                </button>
                           ))}
                        </div>
                    </div>
                    <div className="pt-4 border-t border-gray-700/50">
                        <button onClick={handleProcessBatch} disabled={isProcessing || images.length === 0}
                            className="w-full flex items-center justify-center gap-2 bg-cyan-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-cyan-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed shadow-md shadow-cyan-600/20">
                            {isProcessing ? <Spinner /> : `✨ Apply Edit to ${images.length} Images`}
                        </button>
                    </div>
                </div>
                 <div className="mt-6 border-t border-gray-700/50 pt-6 space-y-3">
                     <button onClick={handleDownloadAll} disabled={isProcessing || images.filter(i => i.status === 'done').length === 0}
                        className="w-full text-center text-sm py-2 bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-semibold">
                        Download All (.zip)
                    </button>
                    <button onClick={handleReset} className="w-full text-center text-sm text-gray-400 hover:text-white transition-colors pt-2">
                        Start New Batch
                    </button>
                </div>
            </aside>
             <main className="flex-1 p-6 md:p-10 overflow-y-auto bg-gray-800/30">
                {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-6 text-sm">{error}</div>}
                
                {images.length === 0 ? (
                    <div 
                         className={`w-full h-full rounded-xl border-2 border-dashed flex items-center justify-center relative overflow-hidden transition-colors duration-300 ${dragOver ? 'border-cyan-400 bg-gray-700/50' : 'border-gray-600'}`}
                         onDragEnter={(e) => { e.preventDefault(); setDragOver(true);}}
                         onDragLeave={(e) => { e.preventDefault(); setDragOver(false);}}
                         onDragOver={(e) => e.preventDefault()}
                         onDrop={(e) => {
                             e.preventDefault();
                             setDragOver(false);
                             handleFileSelect(e.dataTransfer.files);
                         }}
                     >
                        <label htmlFor="batch-file-upload" className="w-full h-full flex flex-col items-center justify-center text-center p-4 cursor-pointer">
                            <UploadIcon />
                            <p className="mt-2 font-semibold text-gray-300">Drag & drop multiple photos here</p>
                            <p className="text-sm text-gray-500">or click to browse</p>
                            <input id="batch-file-upload" type="file" accept="image/*" multiple onChange={(e) => handleFileSelect(e.target.files)} className="sr-only" />
                        </label>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {images.map(image => (
                           <div key={image.id} className="aspect-square rounded-lg overflow-hidden relative group border border-gray-700 shadow-lg">
                               <img src={image.originalUrl} alt={image.file.name} className="w-full h-full object-cover"/>
                               {image.editedUrl && (
                                   <img src={image.editedUrl} alt={`Edited ${image.file.name}`} className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
                               )}
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center" style={{opacity: image.status === 'processing' ? 1 : 0}}>
                                   <Spinner />
                               </div>
                               <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent text-white">
                                    <p className="text-xs truncate">{image.file.name}</p>
                                    <div className={`text-xs font-bold capitalize mt-1 ${
                                        {'pending': 'text-gray-400', 'processing': 'text-cyan-400 animate-pulse', 'done': 'text-green-400', 'error': 'text-red-400'}[image.status]
                                    }`}>{image.status}</div>
                               </div>
                           </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default BatchEditor;