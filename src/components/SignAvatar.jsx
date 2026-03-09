import React, { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import signDictionary from '../data/signDictionary.json';
import { Sparkles } from 'lucide-react';

export default function SignAvatar({ currentWord, isPlaying }) {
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
          const data = await response.json();
          setAnimationData(data);
        } catch (error) {
          console.error("Failed to load Lottie animation for:", currentWord, error);
          setAnimationData(null);
        }
      } else {
        setAnimationData(null);
      }
      setIsLoading(false);
    };

    fetchAnimation();
  }, [currentWord]);

  return (
    <div className="w-full h-full min-h-[400px] flex flex-col bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-xl border border-indigo-100/50 overflow-hidden relative">
      {/* Header bar */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-indigo-100 p-4 flex items-center gap-2">
        <div className="h-3 w-3 rounded-full bg-green-400 animate-pulse"></div>
        <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
          AI Sign Avatar
          <Sparkles className="h-4 w-4 text-indigo-500" />
        </h3>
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
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-10">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          </div>
        )}

        {animationData ? (
          <div className="w-full max-w-[250px] aspect-square">
            <Lottie animationData={animationData} loop={true} autoplay={isPlaying} />
          </div>
        ) : (
          currentWord && !isLoading && (
            <div className="w-48 h-48 bg-white shadow-inner rounded-full flex flex-col items-center justify-center border-4 border-indigo-100">
              <span className="text-5xl mb-2">🤲</span>
              <span className="text-xs text-indigo-400 uppercase tracking-widest font-semibold">Sign Mock</span>
            </div>
          )
        )}
      </div>

      {/* Subtitles Area */}
      <div className="h-24 bg-white/80 backdrop-blur-md border-t border-indigo-100 flex items-center justify-center px-6">
        {currentWord ? (
          <div className="text-center">
            <p className="text-sm text-indigo-400 font-semibold uppercase tracking-wider mb-1">Translating</p>
            <p className="text-2xl font-bold text-indigo-900 px-4 py-1 bg-indigo-100 rounded-lg inline-block">
              {currentWord}
            </p>
          </div>
        ) : (
          <p className="text-slate-400 font-medium italic">No active translation</p>
        )}
      </div>
    </div>
  );
}
