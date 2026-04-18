
import React, { useState } from 'react';
import { searchHeritage } from '../services/geminiService';
import { Button } from './ui/Button';

export const SupremeExplorer: React.FC = () => {
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('All');
  const [result, setResult] = useState<string | null>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'search' | 'maps'>('search');
  const [mapUrl, setMapUrl] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    setSources([]);
    if (mode === 'maps') setMapUrl(`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`);
    try {
      const data = await searchHeritage(query, mode === 'maps', period);
      setResult(data.text || "No insights found.");
      setSources(data.groundingChunks || []);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-20">
      <div className="bg-white p-10 rounded-3xl shadow-xl border border-yoruba-100">
          <div className="flex justify-between items-center mb-10">
              <h2 className="text-4xl font-bold text-yoruba-950 flex items-center gap-4 font-serif">🌍 Explorer</h2>
              <div className="flex bg-yoruba-50 p-1.5 rounded-2xl border border-yoruba-100">
                <button onClick={() => setMode('search')} className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'search' ? 'bg-white text-yoruba-900 shadow-sm border border-yoruba-200' : 'text-yoruba-400 hover:text-yoruba-600'}`}>Archives</button>
                <button onClick={() => setMode('maps')} className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'maps' ? 'bg-white text-yoruba-900 shadow-sm border border-yoruba-200' : 'text-yoruba-400 hover:text-yoruba-600'}`}>Territory</button>
              </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
                <label className="block text-[10px] font-black uppercase text-yoruba-500 mb-2 ml-1">Sacred Era</label>
                <select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full p-4 border-2 border-yoruba-100 rounded-2xl focus:border-yoruba-600 outline-none text-yoruba-950 font-black bg-white appearance-none cursor-pointer">
                    <option value="All">All Eras</option>
                    <option value="Pre-colonial">Pre-colonial</option>
                    <option value="Modern">Modern Diaspora</option>
                </select>
            </div>
            <div className="md:col-span-2">
                <label className="block text-[10px] font-black uppercase text-yoruba-500 mb-2 ml-1">Supreme Inquiry</label>
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Kingdoms, warriors, traditions..." className="w-full p-4 border-2 border-yoruba-100 rounded-2xl focus:border-yoruba-600 outline-none text-yoruba-950 font-bold bg-white placeholder-gray-400" onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
            </div>
            <div className="md:col-span-1 flex items-end">
                <Button onClick={handleSearch} isLoading={loading} className="w-full py-4 rounded-2xl text-lg shadow-lg">Seek Wisdom</Button>
            </div>
          </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
          <div className={`${mode === 'maps' ? 'lg:col-span-1' : 'lg:col-span-3'}`}>
              {result && (
                <div className="bg-white p-10 rounded-3xl shadow-xl border border-yoruba-100 animate-fade-in-up">
                  <h3 className="font-black text-2xl text-yoruba-950 uppercase tracking-[0.2em] mb-8 border-b-4 border-yoruba-600 pb-4 inline-block">Insights</h3>
                  <div className="prose prose-yoruba max-w-none text-yoruba-950 whitespace-pre-wrap leading-relaxed font-bold text-xl">{result}</div>
                  {sources.length > 0 && (
                    <div className="mt-12 pt-8 border-t border-yoruba-50">
                      <h4 className="text-[10px] font-black text-yoruba-500 uppercase tracking-widest mb-6">Verified Grounding Sources</h4>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {sources.map((chunk, idx) => chunk.web && (
                          <a key={idx} href={chunk.web.uri} target="_blank" className="group p-4 bg-yoruba-50 rounded-2xl border-2 border-transparent hover:border-yoruba-300 hover:bg-white transition-all flex items-center justify-between">
                             <div className="flex items-center gap-3">
                               <span className="text-2xl">🔗</span>
                               <span className="text-sm font-black text-yoruba-900 group-hover:underline truncate">{chunk.web.title}</span>
                             </div>
                             <span className="text-xs text-yoruba-300">↗</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
          </div>
          {mode === 'maps' && mapUrl && (
             <div className="lg:col-span-2 h-[650px] bg-white rounded-3xl overflow-hidden border-8 border-white shadow-2xl animate-fade-in">
                <iframe width="100%" height="100%" src={mapUrl} style={{ filter: 'sepia(20%) contrast(110%)' }} />
             </div>
          )}
      </div>
    </div>
  );
};
