"use client";

import { useState } from 'react';
import axios from 'axios';
import dynamic from 'next/dynamic';
import { UploadCloud } from 'lucide-react';
import ExplanationPanel from '../components/ExplanationPanel';
import { Spinner } from '../components/Spinner';

const PdfViewer = dynamic(() => import('../components/PdfViewer'), {
  ssr: false,
  loading: () => <Spinner />,
});

interface Section {
  [key: string]: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [sections, setSections] = useState<Section>({});
  const [fullText, setFullText] = useState<string>("");
  const [explanation, setExplanation] = useState<string | null>(null);
  const [takeaways, setTakeaways] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", uploadedFile);

    try {
      const response = await axios.post('http://localhost:8000/upload-paper', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status === 'success') {
        setSections(response.data.data.sections);
        setFullText(response.data.data.full_text);
        setExplanation("Paper processed successfully! Click on a section or highlight text to get started.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setExplanation("Error processing paper. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSectionClick = async (sectionName: string, sectionText: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/explain-section', {
        section_name: sectionName,
        section_text: sectionText
      });

      if (response.data.status === 'success') {
        setExplanation(response.data.data.explanation);
      }
    } catch (error) {
      console.error("Error explaining section:", error);
      setExplanation("Error explaining section. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSelection = async (text: string) => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/explain-text', {
        text: text,
        context: fullText.substring(0, 1000) // Context limited for MVP simplicity
      });

      if (response.data.status === 'success') {
        setExplanation(response.data.data.explanation);
      }
    } catch (error) {
      console.error("Error explaining text:", error);
      setExplanation("Error explaining text. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetTakeaways = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/key-takeaways', {
        full_text: fullText
      });

      if (response.data.status === 'success') {
        setTakeaways(response.data.data.takeaways);
      }
    } catch (error) {
      console.error("Error getting takeaways:", error);
      setTakeaways("Error getting key takeaways. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex h-screen flex-col items-center justify-between bg-white text-gray-800">
      {/* Navbar */}
      <nav className="w-full bg-white border-b border-gray-200 p-4 flex items-center justify-between shadow-sm z-10">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="text-blue-600 text-2xl">⚡</span>
          PaperLens
        </h1>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-all shadow-sm">
            <UploadCloud size={18} />
            <span className="text-sm font-medium">Upload PDF</span>
            <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden">
        {/* Left Panel: PDF Viewer */}
        <div className="flex-1 h-full overflow-hidden relative border-r border-gray-200 bg-gray-50">
          {isUploading ? (
            <div className="flex items-center justify-center h-full flex-col gap-4">
              <Spinner />
              <p className="text-gray-500 animate-pulse">Processing your paper...</p>
            </div>
          ) : (
            <PdfViewer file={file} onTextSelection={handleTextSelection} />
          )}
        </div>

        {/* Right Panel: Explanations */}
        <div className="w-[400px] h-full overflow-hidden shrink-0">
          <ExplanationPanel
            sections={sections}
            explanation={explanation}
            isLoading={isLoading}
            takeaways={takeaways}
            onSectionClick={handleSectionClick}
            onGetTakeaways={handleGetTakeaways}
          />
        </div>
      </div>
    </main>
  );
}
