
import React, { useState, useEffect, useRef } from 'react';
import { generateProImage, editImage, generateVeoVideo, checkAndRequestApiKey } from '../services/geminiService';
import { Button } from './ui/Button';
import { AspectRatio, ImageSize } from '../types';

type StudioMode = 'GENERATE' | 'EDIT' | 'ANIMATE';

interface FeedItem {
  id: string;
  url: string;
  author: string;
  type: 'image' | 'video';
  prompt: string;
  likes: number;
  timestamp: number;
}

export const CreativeStudio: React.FC = () => {
  const [showTools, setShowTools] = useState(false);
  const [mode, setMode] = useState<StudioMode>('GENERATE');
  const [prompt, setPrompt] = useState('');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [imgSize, setImgSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
    const mockFeed: FeedItem[] = [
      {
        id: '1',
        url: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=1000&auto=format&fit=crop',
        author: 'Supreme Bolu',
        type: 'image',
        prompt: 'Yoruba patterns in neon glass',
        likes: 12,
        timestamp: Date.now() - 3600000
      },
      {
        id: '2',
        url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1000&auto=format&fit=crop',
        author: 'Supreme Kemi',
        type: 'image',
        prompt: 'Royal Oyo palace in golden hour',
        likes: 24,
        timestamp: Date.now() - 7200000
      }
    ];
    setFeed(mockFeed);

    const handleClickOutside = () => setActiveMenuId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSubmit = async () => {
    setLoading(true); setError(null); setResultUrl(null);
    try {
      await checkAndRequestApiKey();
      if (mode === 'GENERATE') {
        const url = await generateProImage(prompt, imgSize, aspectRatio);
        setResultUrl(url);
        
        const newItem: FeedItem = {
          id: crypto.randomUUID(),
          url,
          author: 'Supreme Self',
          type: 'image',
          prompt,
          likes: 0,
          timestamp: Date.now()
        };
        setFeed([newItem, ...feed]);
      } else {
        setError("Tool limited for mobile use.");
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleMenuAction = (action: string, item: FeedItem) => {
    setActiveMenuId(null);
    alert(`Imperial Action: ${action} for creation by ${item.author}`);
  };

  return (
    <div className="space-y-4 animate-fade-in pb-10">
      <div className="regal-card p-4 rounded-md relative overflow-hidden bg-obsidian-light shadow-xl border-gold-border/40">
        <div className="flex justify-between items-center relative z-10 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-gold-mid bg-black/40 flex items-center justify-center text-lg">🎨</div>
              <div>
                  <h2 className="text-sm font-black gold-text font-serif tracking-tighter uppercase leading-none">SupremeStudio</h2>
                  <p className="text-gold-mid/30 text-[6px] font-bold uppercase tracking-widest leading-none mt-1 font-sans">Global Creation Feed</p>
              </div>
            </div>
            <button 
              onClick={() => setShowTools(!showTools)} 
              className={`px-4 py-2 rounded-sm text-[8px] font-black uppercase tracking-widest transition-all border ${showTools ? 'bg-red-500/20 text-red-500 border-red-500/40' : 'gold-bg text-royal-950 border-gold-mid shadow-lg'}`}
            >
              {showTools ? '✕ Close' : '+ New Creation'}
            </button>
        </div>
      </div>

      {showTools ? (
        <div className="regal-card p-4 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/30 animate-fade-in-up shadow-2xl">
          <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 no-scrollbar">
            {['GENERATE', 'EDIT', 'ANIMATE'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m as any)}
                className={`px-3 py-1.5 rounded-sm text-[7px] font-bold uppercase tracking-widest transition-all border shrink-0 font-sans ${mode === m ? 'gold-bg text-royal-950 border-gold-mid shadow-sm' : 'bg-black/30 border-gold-border/10 text-gold-mid/30'}`}
              >
                {m === 'GENERATE' ? 'Image Gen' : m === 'EDIT' ? 'Photo Edit' : 'Video Creation'}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-2.5 bg-black/20 border border-gold-border/15 rounded-sm h-20 focus:border-gold-mid transition-all text-[10px] font-sans font-bold text-gold-mid placeholder-gold-mid/5 outline-none resize-none"
              placeholder="Describe your vision..."
            />
            <Button onClick={handleSubmit} isLoading={loading} className="w-full py-3 text-[9px] font-sans">
              Ignite Forge
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {feed.map(item => (
            <div key={item.id} className="regal-card rounded-md bg-white dark:bg-obsidian-panel border-gold-border/20 overflow-hidden shadow-xl animate-fade-in-up">
              <div className="p-3 flex items-center justify-between border-b border-gold-border/10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gold-start/20 flex items-center justify-center text-[10px] border border-gold-border/40 font-black text-gold-mid">
                    {item.author.split(' ').pop()?.charAt(0) || 'S'}
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-black text-royal-950 dark:text-gold-mid uppercase tracking-widest">{item.author}</p>
                    <p className="text-[6px] opacity-40 uppercase font-sans tracking-widest">{new Date(item.timestamp).toLocaleTimeString()} • Heritage Post</p>
                  </div>
                </div>
              </div>
              <div className="relative w-full aspect-square bg-black">
                <img src={item.url} className="w-full h-full object-cover" alt="Community creation" />
              </div>
              <div className="p-4 space-y-3 text-left">
                <div className="flex items-center gap-6">
                  <button className="text-gold-mid hover:scale-110 transition-transform flex items-center gap-1.5 group">
                    <span className="text-sm">⚔️</span>
                    <span className="text-[9px] font-black group-hover:gold-text">{item.likes} Honors</span>
                  </button>
                </div>
                <div className="bg-gold-start/[0.03] p-3 rounded-sm border-l-2 border-gold-mid">
                  <p className="text-[11px] leading-relaxed dark:text-gray-200 text-royal-950 italic font-serif">
                    "{item.prompt}"
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
