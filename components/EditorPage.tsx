import React, { useState } from 'react';
import SingleEditor from './SingleEditor';
import BatchEditor from './BatchEditor';

const MagicWandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104l-1.275 1.275a3.75 3.75 0 000 5.304l7.538 7.538a3.75 3.75 0 005.304 0l1.275-1.275M9.75 3.104L6.375 6.48m3.375-3.376L13.125 6.48m-3.375-3.376l3.375 3.376" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.25l1.5 1.5m1.5-1.5L3 8.25zm1.5 9l1.5 1.5m-1.5-1.5L4.5 18.75zm6-1.5l1.5 1.5m-1.5-1.5l-1.5 1.5m6-1.5l1.5 1.5m-1.5-1.5l-1.5 1.5M18 3l1.5 1.5m-1.5-1.5L18 4.5" />
    </svg>
);

type Mode = 'editor' | 'batch';

const EditorPage: React.FC = () => {
    const [mode, setMode] = useState<Mode>('editor');

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-gray-900 text-white font-sans">
            <header className="flex-shrink-0 bg-[#111827] border-b border-gray-700/50 px-6 py-3 flex items-center justify-between z-20">
                 <div className="flex items-center gap-3">
                     <MagicWandIcon className="h-8 w-8 text-cyan-400"/>
                    <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">Divine Images</h1>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-gray-800 p-1">
                    <button 
                        onClick={() => setMode('editor')}
                        className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${mode === 'editor' ? 'bg-cyan-600 text-white shadow-sm' : 'text-gray-300 hover:bg-gray-700'}`}
                    >
                        Single Editor
                    </button>
                     <button 
                        onClick={() => setMode('batch')}
                        className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${mode === 'batch' ? 'bg-cyan-600 text-white shadow-sm' : 'text-gray-300 hover:bg-gray-700'}`}
                    >
                        Batch Processor
                    </button>
                </div>
            </header>
            <div className="flex-grow overflow-hidden">
                {mode === 'editor' ? <SingleEditor /> : <BatchEditor />}
            </div>
        </div>
    );
};

export default EditorPage;
