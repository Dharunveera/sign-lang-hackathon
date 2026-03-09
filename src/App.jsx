import React, { useState, useEffect, useRef } from 'react';
import LinkInput from './components/LinkInput';
import VideoPlayer from './components/VideoPlayer';
import SignAvatar from './components/SignAvatar';
import transcriptData from './data/transcript.json';
import { Bot, Ear, LayoutDashboard } from 'lucide-react';

function App() {
  const [videoId, setVideoId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const playerRef = useRef(null);
  const timerRef = useRef(null);

  const handleVideoSubmit = (id) => {
    setVideoId(id);
    setCurrentWord('');
    setCurrentTime(0);
  };

  const syncTranslation = () => {
    if (!playerRef.current) return;

    // In a real app we'd get currentTime from playerRef.current.getCurrentTime()
    // For mock sync, we'll increment time based on interval
    setCurrentTime((prev) => {
      const newTime = prev + 1;

      // Find the word that corresponds to the current time window
      // Our mock steps every 3 seconds
      const currentEntry = transcriptData.slice().reverse().find(entry => newTime >= entry.time);
      if (currentEntry) {
        setCurrentWord(currentEntry.word);
      }
      return newTime;
    });
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(syncTranslation, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying]);

  const onPlayerReady = (event) => {
    playerRef.current = event.target;
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-200/40 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-200/40 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">

        {/* Header */}
        <header className="mb-12 text-center flex flex-col items-center justify-center">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <Ear className="h-8 w-8 text-white" />
            <Bot className="h-6 w-6 text-white absolute translate-x-3 translate-y-3 opacity-80" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Brocode Sign <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">AI</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">
            Bridging the gap between spoken language and sign language in real-time. Paste a YouTube video to begin.
          </p>
        </header>

        {/* Input Section */}
        <div className="mb-12">
          <LinkInput onVideoSubmit={handleVideoSubmit} />
        </div>

        {/* Main Content Area */}
        {videoId && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in-up">

            {/* Video Player Column */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="flex items-center gap-2 px-1">
                <LayoutDashboard className="h-5 w-5 text-slate-400" />
                <h2 className="text-xl font-bold text-slate-800">Source Video</h2>
              </div>
              <VideoPlayer
                videoId={videoId}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onReady={onPlayerReady}
              />
            </div>

            {/* Sign Avatar Column */}
            <div className="lg:col-span-4 h-full">
              <SignAvatar currentWord={currentWord} isPlaying={isPlaying} />
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
