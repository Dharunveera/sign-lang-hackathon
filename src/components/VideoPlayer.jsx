import React from 'react';
import YouTube from 'react-youtube';

export default function VideoPlayer({ videoId, onPlay, onPause, onReady }) {
  const opts = {
    height: '100%',
    width: '100%',
    playerVars: {
      // https://developers.google.com/youtube/player_parameters
      autoplay: 0,
      modestbranding: 1,
      rel: 0,
    },
  };

  if (!videoId) {
    return (
      <div className="w-full aspect-video bg-slate-200 rounded-2xl flex items-center justify-center border-2 border-dashed border-slate-300 shadow-inner">
        <p className="text-slate-500 font-medium">Video player will appear here</p>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl ring-1 ring-slate-900/5 bg-black">
      <YouTube 
        videoId={videoId} 
        opts={opts} 
        onPlay={onPlay} 
        onPause={onPause}
        onReady={onReady}
        className="w-full h-full"
        iframeClassName="w-full h-full object-cover"
      />
    </div>
  );
}
