
import React, { useState } from 'react';
import { searchHeritage } from '../services/geminiService';
import { Button } from './ui/Button';

export const HeritageExplorer: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'search' | 'maps'>('search');

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true); setResult(null); setSources([]);
    try {
      const data = await searchHeritage(query, mode === 'maps');
      setResult(data.text);
      setSources(data.groundingChunks || []);
    } catch (error) {
      setResult("Oracle failed to respond.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="regal-card p-4 rounded-md bg-obsidian-light">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-sm font-bold gold-text font-serif flex items-center gap-1.5 uppercase tracking-tight leading-none">
            {mode === 'search' ? '🌍 SupremeExplorer' : '📍 Territory'}
          </h2>
          <div className="flex gap-1">
            <button 
              onClick={() => setMode('search')}
              className={`px-3 py-1 rounded-sm border text-[6px] font-black uppercase tracking-widest transition-all ${mode === 'search' ? 'gold-bg text-royal-950 border-gold-mid' : 'bg-black/20 border-gold-border/10 text-gold-mid/30'}`}
            >
              Archives
            </button>
            <button 
              onClick={() => setMode('maps')}
              className={`px-3 py-1 rounded-sm border text-[6px] font-black uppercase tracking-widest transition-all ${mode === 'maps' ? 'gold-bg text-royal-950 border-gold-mid' : 'bg-black/20 border-gold-border/10 text-gold-mid/30'}`}
            >
              Maps
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={mode === 'search' ? "Oyo Empire roots..." : "Yoruba spots in Texas..."}
            className="w-full p-2.5 border border-gold-border/20 rounded-sm focus:outline-none text-[10px] font-bold bg-black/5"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} isLoading={loading} className="w-full py-2.5 text-[9px]">
            Consult Oracle
          </Button>
        </div>

        {result && (
          <div className="mt-4 bg-black/40 p-3 rounded-sm border border-gold-border/10 animate-fade-in-up max-h-[250px] overflow-y-auto custom-scroll">
            <div className="text-[11px] font-serif dark:text-white/90 text-royal-900 whitespace-pre-wrap leading-relaxed font-bold">
              {result}
            </div>

            {sources.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gold-border/10">
                <h4 className="text-[6px] font-black text-gold-mid uppercase tracking-widest mb-1.5">Verification Scrolls</h4>
                <ul className="space-y-1">
                  {sources.map((chunk, idx) => chunk.web && (
                    <li key={idx}>
                      <a href={chunk.web.uri} target="_blank" className="text-blue-500 hover:underline text-[8px] flex items-center gap-1 truncate opacity-80">
                        🔗 {chunk.web.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
