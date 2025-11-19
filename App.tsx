import React, { useState } from 'react';
import { UploadZone } from './components/UploadZone';
import { StoryCard } from './components/StoryCard';
import { generateStoryFromImage } from './services/geminiService';
import { GenerationStatus, StoryData } from './types';
import { Sparkles, BookOpen, X, ArrowRight, PenTool } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  
  // New state for the drafting phase
  const [pendingImage, setPendingImage] = useState<{base64: string, mimeType: string} | null>(null);
  const [userContext, setUserContext] = useState<string>('');

  const handleImageSelected = (base64: string, mimeType: string) => {
    // Instead of generating immediately, we set the pending image to show the draft UI
    setPendingImage({ base64, mimeType });
  };

  const handleGenerateClick = async () => {
    if (!pendingImage) return;

    setStatus(GenerationStatus.ANALYZING);
    
    try {
      // Generate Story with the optional user context
      const storyText = await generateStoryFromImage(
        pendingImage.base64, 
        pendingImage.mimeType,
        userContext
      );
      
      setStoryData({
        text: storyText,
        imageUrl: `data:${pendingImage.mimeType};base64,${pendingImage.base64}`
      });
      setStatus(GenerationStatus.COMPLETE);

    } catch (error) {
      console.error(error);
      setStatus(GenerationStatus.ERROR);
      alert("Something went wrong while asking the muse. Please try again.");
      setStatus(GenerationStatus.IDLE);
    }
  };

  const handleReset = () => {
    setStoryData(null);
    setPendingImage(null);
    setUserContext('');
    setStatus(GenerationStatus.IDLE);
  };

  const clearPendingImage = () => {
    setPendingImage(null);
    setUserContext('');
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-800 font-sans selection:bg-indigo-100">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-900">
            <BookOpen className="w-6 h-6" />
            <h1 className="text-xl font-serif font-bold tracking-tight">Muse</h1>
          </div>
          <a 
            href="https://ai.google.dev" 
            target="_blank" 
            rel="noreferrer"
            className="text-xs font-medium text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            Powered by Gemini
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-16">
        
        {/* Hero Section */}
        <div className={`text-center transition-all duration-500 ${status === GenerationStatus.COMPLETE || pendingImage ? 'mb-8' : 'mb-16'}`}>
           <h2 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-4">
            {status === GenerationStatus.COMPLETE ? "The Story Begins" : "Visual Storytelling"}
           </h2>
           <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">
             {status === GenerationStatus.COMPLETE 
               ? "Here is the opening chapter inspired by your vision."
               : "Upload an image and let our AI ghostwriter craft a compelling opening paragraph, brought to life with expressive narration."}
           </p>
        </div>

        {/* Content Area */}
        <div className="flex flex-col items-center justify-center w-full min-h-[400px]">
          
          {/* 1. IDLE: Show Upload Zone if no image selected yet */}
          {status === GenerationStatus.IDLE && !pendingImage && (
             <UploadZone 
                onImageSelected={handleImageSelected} 
                isProcessing={false} 
             />
          )}

          {/* 2. IDLE but Image Selected: Show Drafting UI */}
          {status === GenerationStatus.IDLE && pendingImage && (
            <div className="w-full max-w-4xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden flex flex-col md:flex-row animate-in fade-in zoom-in-95 duration-300 border border-slate-100">
               {/* Image Preview */}
               <div className="md:w-1/2 relative bg-slate-100 h-64 md:h-auto group">
                  <img 
                    src={`data:${pendingImage.mimeType};base64,${pendingImage.base64}`} 
                    alt="Draft inspiration" 
                    className="w-full h-full object-cover"
                  />
                  <button 
                    onClick={clearPendingImage}
                    className="absolute top-4 left-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
               </div>

               {/* Context Input */}
               <div className="md:w-1/2 p-8 flex flex-col">
                  <div className="flex items-center gap-2 mb-4 text-indigo-600">
                    <PenTool className="w-5 h-5" />
                    <h3 className="font-serif font-bold text-lg">Add Details</h3>
                  </div>
                  
                  <div className="flex-grow mb-6">
                    <label className="block text-sm text-slate-500 mb-2">
                      Want to guide the story? Add character names, specific themes, or plot points here (optional).
                    </label>
                    <textarea
                      value={userContext}
                      onChange={(e) => setUserContext(e.target.value)}
                      placeholder="e.g. A cyberpunk detective named Kael searching for a lost digital key in the rain..."
                      className="w-full h-40 p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none transition-all text-slate-700 placeholder:text-slate-400"
                    />
                  </div>

                  <button 
                    onClick={handleGenerateClick}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2 group"
                  >
                    <span>Generate Story</span>
                    <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
               </div>
            </div>
          )}

          {/* 3. ANALYZING: Loading State */}
          {status === GenerationStatus.ANALYZING && (
            <div className="w-full max-w-xl h-80 flex flex-col items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 p-8 animate-pulse">
              <div className="relative w-16 h-16 mb-6">
                 <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <h3 className="text-xl font-serif text-slate-800 mb-2">Weaving the narrative...</h3>
              <p className="text-slate-400 text-sm">Incorporating your vision into the scene.</p>
            </div>
          )}

          {/* 4. COMPLETE: Show Result */}
          {status === GenerationStatus.COMPLETE && storyData && (
            <StoryCard 
              story={storyData.text}
              imageUrl={storyData.imageUrl}
              onReset={handleReset}
            />
          )}
        </div>

      </main>

    </div>
  );
};

export default App;