import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import signDictionary from '../data/signDictionary.json';
import { Sparkles, List } from 'lucide-react';

export default function SignAvatar({ currentWord, isPlaying, wordList = [], currentIndex = 0 }) {
  const [animationData, setAnimationData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!currentWord) {
      setAnimationData(null);
      return;
    }

    const fetchAnimation = async () => {
      setIsLoading(true);
      const url = signDictionary[currentWord.toLowerCase()];
      
      if (url) {
        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error("Invalid response");
          const data = await response.json();
          setAnimationData(data);
        } catch (error) {
          console.error("Failed to load Lottie animation for:", currentWord, error);
          setAnimationData(null);
        }
      } else {
        setAnimationData(null); // Word unsupported
      }
      setIsLoading(false);
    };

    fetchAnimation();
  }, [currentWord]);

  // Compute upcoming words for the queue UI (next 3 words, if available)
  const upcomingWords = wordList.slice(currentIndex + 1, currentIndex + 4);
  const totalWords = wordList.length;

  return (
    <div className="w-full h-full min-h-[400px] flex flex-col bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-xl border border-indigo-100/50 overflow-hidden relative">
      {/* Header bar */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-indigo-100 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-green-400 animate-pulse"></div>
          <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
            AI Sign Avatar
            <Sparkles className="h-4 w-4 text-indigo-500" />
          </h3>
        </div>
        
        {totalWords > 0 && (
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500 bg-white/50 px-2 py-1 rounded-md border border-slate-200">
            <List className="h-3 w-3" />
            {currentIndex + 1} / {totalWords}
          </div>
        )}
      </div>
      
      {/* Avatar Display Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
        {!isPlaying && !currentWord && (
          <div className="text-center opacity-60">
            <div className="w-32 h-32 mx-auto bg-indigo-100 rounded-full mb-4 flex items-center justify-center">
              <span className="text-4xl">👋</span>
            </div>
            <p className="text-indigo-800 font-medium">Waiting for video...</p>
          </div>
        )}

        {isPlaying && isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-10 transition-opacity">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin shadow-lg"></div>
          </div>
        )}

        {animationData ? (
          <div className="w-full max-w-[250px] aspect-square transition-all duration-300">
            <Lottie animationData={animationData} loop={true} autoplay={isPlaying} />
          </div>
        ) : (
          currentWord && !isLoading && (
            <div className="w-48 h-48 bg-white shadow-inner rounded-full flex flex-col items-center justify-center border-4 border-indigo-100 shadow-indigo-100/50">
              <span className="text-5xl mb-3 filter grayscale opacity-80">❓</span>
              <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-bold text-center px-4 leading-relaxed">
                No sign<br/>available
              </span>
            </div>
          )
        )}
      </div>

      {/* Subtitles Area */}
      <div className="bg-white/90 backdrop-blur-md border-t border-indigo-100 px-6 py-4 flex flex-col items-center justify-center min-h-[100px]">
        {currentWord ? (
          <div className="text-center w-full flex flex-col items-center">
            <p className="text-xs text-indigo-400 font-bold uppercase tracking-[0.2em] mb-2">Current Sign</p>
            <p className="text-2xl font-black text-indigo-900 bg-indigo-50 border border-indigo-100 rounded-xl px-6 py-2 shadow-sm inline-flex items-center gap-2">
              {currentWord}
            </p>
            
            {/* The Upcoming Queue */}
            {upcomingWords.length > 0 && (
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-400 font-medium">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mr-1">Next:</span>
                {upcomingWords.map((word, i) => (
                  <React.Fragment key={i}>
                    <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{word}</span>
                    {i < upcomingWords.length - 1 && <span className="opacity-40 text-xs">→</span>}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-slate-400 font-medium italic h-full flex items-center">No active translation</p>
        )}
      </div>
    </div>
  );
}
