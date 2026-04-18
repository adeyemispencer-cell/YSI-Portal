
import React, { useState, useEffect, useRef } from 'react';
import { STORAGE_KEYS } from '../services/geminiService';

export const BackgroundMusic: React.FC<{ playOnMount?: boolean }> = ({ playOnMount = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState(localStorage.getItem(STORAGE_KEYS.MASTER_MUSIC) || "https://cdn.pixabay.com/audio/2023/10/05/audio_73d2b7f05a.mp3");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const handleMasterUpdate = () => {
      const newUrl = localStorage.getItem(STORAGE_KEYS.MASTER_MUSIC);
      if (newUrl && newUrl !== audioUrl) {
        setAudioUrl(newUrl);
        // If it was playing, we might want to restart it with the new track
        if (isPlaying && audioRef.current) {
          audioRef.current.load();
          audioRef.current.play().catch(() => setIsPlaying(false));
        }
      }
    };

    window.addEventListener('ysi_master_update', handleMasterUpdate);
    
    if (playOnMount && audioRef.current && !isPlaying) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }

    return () => window.removeEventListener('ysi_master_update', handleMasterUpdate);
  }, [audioUrl, isPlaying, playOnMount]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(err => {
        console.error("Music playback blocked by browser:", err);
        alert("Please interact with the page first to enable the anthem.");
      });
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-[60]">
      <audio 
        ref={audioRef} 
        src={audioUrl} 
        loop 
        preload="auto"
      />
      <button 
        onClick={toggleMusic}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-lg border backdrop-blur-md ${isPlaying ? 'bg-gold-start/20 border-gold-mid text-gold-mid animate-pulse' : 'bg-black/40 border-white/10 text-white/40 hover:text-white'}`}
        title={isPlaying ? "Pause Anthem" : "Play Anthem"}
      >
        <span className="text-xs">{isPlaying ? '⏸' : '🎵'}</span>
      </button>
    </div>
  );
};
