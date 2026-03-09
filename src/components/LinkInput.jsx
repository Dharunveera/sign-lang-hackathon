import React, { useState, useEffect } from 'react';
import { Youtube, Loader2 } from 'lucide-react';

export default function LinkInput({ onVideoSubmit, isLoading, apiError }) {
  const [url, setUrl] = useState('');
  const [localError, setLocalError] = useState('');

  // Clear local error if a new api error comes in
  useEffect(() => {
    if (apiError) setLocalError('');
  }, [apiError]);

  const extractVideoId = (inputUrl) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = inputUrl.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    const videoId = extractVideoId(url);
    if (videoId) {
      setLocalError('');
      onVideoSubmit(videoId);
    } else {
      setLocalError('Please enter a valid YouTube URL');
    }
  };

  const displayError = localError || apiError;

  return (
    <div className="w-full max-w-2xl mx-auto backdrop-blur-md bg-white/70 p-6 rounded-2xl shadow-xl border border-white/20">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Youtube className="h-5 w-5 text-red-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-700 shadow-sm placeholder:text-slate-400 disabled:opacity-50"
            placeholder="Paste YouTube link here..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !url.trim()}
          className="px-6 py-3 min-w-[180px] bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95 flex-shrink-0 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processing...
            </>
          ) : (
            'Start Translation'
          )}
        </button>
      </form>
      {displayError && <p className="mt-3 text-sm text-red-500 font-medium px-1 flex items-center"><span className="mr-1">⚠️</span> {displayError}</p>}
    </div>
  );
}
