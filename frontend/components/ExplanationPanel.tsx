"use client";

import { useState } from 'react';
import { BookOpen, Highlighter, List } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Section {
    [key: string]: string;
}

interface ExplanationPanelProps {
    sections: Section;
    explanation: string | null;
    isLoading: boolean;
    takeaways: string | null;
    onSectionClick: (sectionName: string, sectionText: string) => void;
    onGetTakeaways: () => void;
}

export default function ExplanationPanel({
    sections,
    explanation,
    isLoading,
    takeaways,
    onSectionClick,
    onGetTakeaways
}: ExplanationPanelProps) {

    const [activeTab, setActiveTab] = useState<'explanation' | 'takeaways'>('explanation');

    return (
        <div className="flex flex-col h-full bg-white border-l border-gray-200 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <BookOpen size={20} />
                    Study Assistant
                </h2>
            </div>

            {/* Tabs / Controls */}
            <div className="flex p-2 gap-2 border-b border-gray-100">
                <button
                    onClick={() => setActiveTab('explanation')}
                    className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${activeTab === 'explanation' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100 text-gray-600'}`}
                >
                    Explanations
                </button>
                <button
                    onClick={() => {
                        setActiveTab('takeaways');
                        if (!takeaways) onGetTakeaways();
                    }}
                    className={`flex-1 py-2 px-4 rounded text-sm font-medium transition-colors ${activeTab === 'takeaways' ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100 text-gray-600'}`}
                >
                    Takeaways
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500 animate-pulse">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p>Generating insights...</p>
                    </div>
                ) : (
                    <>
                        {activeTab === 'explanation' && (
                            <div className="space-y-6">
                                {explanation ? (
                                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                                        <div className="prose prose-sm prose-blue text-gray-700 max-w-none">
                                            <ReactMarkdown>
                                                {explanation}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-500 mt-10">
                                        <p>Select a section or highlight text to get an explanation.</p>
                                    </div>
                                )}

                                {/* Section List */}
                                <div className="mt-8">
                                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Sections detected</h3>
                                    <div className="space-y-2">
                                        {Object.keys(sections).length > 0 ? (
                                            Object.entries(sections).map(([name, text]) => (
                                                <button
                                                    key={name}
                                                    onClick={() => onSectionClick(name, text)}
                                                    className="w-full text-left p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all text-sm font-medium text-gray-700 capitalize flex items-center justify-between group"
                                                >
                                                    {name}
                                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-blue-500">Explain →</span>
                                                </button>
                                            ))
                                        ) : (
                                            <p className="text-sm text-gray-400 italic">No sections detected yet. Upload a paper.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'takeaways' && (
                            <div className="space-y-4">
                                {takeaways ? (
                                    <div className="prose prose-sm prose-blue text-gray-700 max-w-none">
                                        <ReactMarkdown>
                                            {takeaways}
                                        </ReactMarkdown>
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-500 mt-10">
                                        <p>Click the tab to generate key takeaways.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
