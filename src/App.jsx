import React, { useState, useEffect, useRef } from 'react';
import LinkInput from './components/LinkInput';
import VideoPlayer from './components/VideoPlayer';
import SignAvatar from './components/SignAvatar';
import { fetchSignWords } from './services/apiService';
import { Bot, Ear, LayoutDashboard } from 'lucide-react';

function App() {
  const [videoId, setVideoId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // API state
  const [words, setWords] = useState([]);
  const [isLoadingWords, setIsLoadingWords] = useState(false);
  const [apiError, setApiError] = useState(null);
  
  // Animation state
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const playerRef = useRef(null);
  const timerRef = useRef(null);

  // How long to show each sign (in ms)
  const WORD_INTERVAL_MS = 3000;

  const handleVideoSubmit = async (id) => {
    // Reset state for new video
    setVideoId(null);
    setWords([]);
    setCurrentWordIndex(0);
    setApiError(null);
    setIsPlaying(false);
    
    setIsLoadingWords(true);
    
    try {
      // 1. Fetch transcript words from FastAPI backend
      const fetchedWords = await fetchSignWords(id);
      
      // 2. Success - store words and display the video/avatar players
      setWords(fetchedWords);
      setVideoId(id);
    } catch (err) {
      // 3. Error - display it below the input field and don't load the player
      setApiError(err.message);
    } finally {
      setIsLoadingWords(false);
    }
  };

  const syncTranslation = () => {
    // Every interval cycle, advance to the next word in the list
    setCurrentWordIndex((prevIndex) => {
      // If we've reached the end of the array, just hold on the last word
      if (prevIndex >= words.length - 1) {
        // Alternatively, we could wrap around: return 0;
        return prevIndex;
      }
      return prevIndex + 1;
    });
  };

  useEffect(() => {
    if (isPlaying && words.length > 0) {
      // Start the loop when the video plays
      timerRef.current = setInterval(syncTranslation, WORD_INTERVAL_MS);
    } else {
      // Pause loop if video stops
      if (timerRef.current) clearInterval(timerRef.current);
    }
    
    // Cleanup on unmount or deps change
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, words]);

  const onPlayerReady = (event) => {
    playerRef.current = event.target;
  };
  
  // Get the current word string to pass to the Avatar
  const currentWord = words.length > 0 && currentWordIndex < words.length 
    ? words[currentWordIndex] 
    : '';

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
          <LinkInput 
            onVideoSubmit={handleVideoSubmit} 
            isLoading={isLoadingWords}
            apiError={apiError}
          />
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
              <SignAvatar 
                currentWord={currentWord} 
                isPlaying={isPlaying} 
                wordList={words}
                currentIndex={currentWordIndex}
              />
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default App;
