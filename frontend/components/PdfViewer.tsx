"use client";

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';


// Set up the worker for PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
    file: File | null;
    onTextSelection: (text: string) => void;
}

export default function PdfViewer({ file, onTextSelection }: PdfViewerProps) {
    const [numPages, setNumPages] = useState<number>(0);

    function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
        setNumPages(numPages);
    }

    const handleTextSelection = () => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
            onTextSelection(selection.toString());
        }
    };

    return (
        <div className="flex flex-col items-center p-4 bg-gray-100 overflow-y-auto h-full" onMouseUp={handleTextSelection}>
            {file ? (
                <Document
                    file={file}
                    onLoadSuccess={onDocumentLoadSuccess}
                    className="shadow-lg"
                >
                    {/* Render all pages for simplicity in scrolling */}
                    {Array.from(new Array(numPages), (el, index) => (
                        <Page
                            key={`page_${index + 1}`}
                            pageNumber={index + 1}
                            width={600}
                            className="mb-4"
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                        />
                    ))}
                </Document>
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                    Upload a PDF to start reading
                </div>
            )}
        </div>
    );
}
