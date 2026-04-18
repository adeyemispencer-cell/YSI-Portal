
import React, { useState } from 'react';
import { generateSpeech } from '../../services/geminiService';

export const SpeechButton: React.FC<{ text: string; size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ text, size = 'md', className = '' }) => {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing) return;
    setLoading(true);
    try {
       const audioUrl = await generateSpeech(text);
       if (audioUrl) {
           const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
           const response = await fetch(audioUrl);
           const arrayBuffer = await response.arrayBuffer();
           const dataInt16 = new Int16Array(arrayBuffer.slice(0, arrayBuffer.byteLength - (arrayBuffer.byteLength % 2)));
           const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
           const channelData = buffer.getChannelData(0);
           for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
           const source = audioCtx.createBufferSource();
           source.buffer = buffer;
           source.connect(audioCtx.destination);
           source.onended = () => { setPlaying(false); audioCtx.close(); };
           setPlaying(true);
           source.start();
       }
    } catch (err: any) {
       if (err.message === "QUOTA_EXCEEDED") {
         alert("The Supreme Voice is resting (Quota Exceeded). Try again soon.");
       } else {
         alert("Connection weak. Could not speak.");
       }
    } finally {
       setLoading(false);
    }
  };

  const sizes = { sm: 'p-1.5 text-xs', md: 'p-2.5 text-base', lg: 'p-4 text-xl' };
  return (
    <button onClick={handlePlay} disabled={loading || playing} className={`${sizes[size]} rounded-full bg-yoruba-600 text-white hover:bg-yoruba-700 shadow-md ${loading ? 'animate-pulse' : ''} ${className}`}>
      {loading ? '⏳' : playing ? '🔊' : '🔈'}
    </button>
  );
};
