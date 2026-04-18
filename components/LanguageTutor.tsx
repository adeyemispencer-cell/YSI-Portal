
import React, { useState, useEffect } from 'react';
import { translateOrTeach, generateQuizQuestion, generateMatchingGame, generateMasoyinboGame } from '../services/geminiService';
import { Button } from './ui/Button';
import { QuizData, MatchingPair, MasoyinboQuestion, DifficultyLevel } from '../types';
import { SpeechButton } from './ui/SpeechButton';

type GameMode = 'QUIZ' | 'MATCH' | 'MASOYINBO' | null;
type GameStep = 'SELECTION' | 'DIFFICULTY' | 'PLAYING';

export const LanguageTutor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'translate' | 'teach' | 'games'>('translate');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Game States
  const [gameMode, setGameMode] = useState<GameMode>(null);
  const [gameStep, setGameStep] = useState<GameStep>('SELECTION');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [score, setScore] = useState(0);
  const [gameData, setGameData] = useState<any>(null);
  const [feedback, setFeedback] = useState<{ msg: string; success: boolean } | null>(null);

  useEffect(() => {
    if (gameStep === 'PLAYING' && !gameData) {
      loadNewRound();
    }
  }, [gameStep]);

  const loadNewRound = async (level?: DifficultyLevel) => {
    setLoading(true);
    setFeedback(null);
    const activeLevel = level || difficulty;
    try {
      let data;
      if (gameMode === 'QUIZ') data = await generateQuizQuestion(activeLevel);
      else if (gameMode === 'MATCH') data = await generateMatchingGame(activeLevel);
      else if (gameMode === 'MASOYINBO') data = await generateMasoyinboGame(activeLevel);
      setGameData(data);
    } catch (e) {
      console.error(e);
      setFeedback({ msg: "Error consulting the archives.", success: false });
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await translateOrTeach(input, activeTab as 'translate' | 'teach');
      setOutput(res);
    } catch (e) {
      setOutput("Service unavailable.");
    } finally {
      setLoading(false);
    }
  };

  const selectGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameStep('DIFFICULTY');
  };

  const selectDifficulty = (level: DifficultyLevel) => {
    setDifficulty(level);
    setGameStep('PLAYING');
  };

  const resetGame = () => {
    setGameMode(null);
    setGameStep('SELECTION');
    setScore(0);
    setGameData(null);
    setFeedback(null);
  };

  const handleAnswer = (selected: string) => {
    if (loading || feedback) return;
    
    // For Match, we expect the user to pick the correct English for the first Yoruba word in the array
    const correctAnswer = gameMode === 'MATCH' ? (gameData[0]?.english) : gameData.answer;
    const isCorrect = selected.toLowerCase() === correctAnswer.toLowerCase();

    if (isCorrect) {
      setScore(s => s + 10);
      setFeedback({ msg: "Òtítọ́! (Correct!)", success: true });
    } else {
      setFeedback({ msg: `Rárá. Correct: ${correctAnswer}`, success: false });
    }
  };

  const showNav = gameStep === 'SELECTION';

  return (
    <div className="animate-fade-in space-y-3">
      <div className={`regal-card rounded-md overflow-hidden bg-obsidian-light min-h-[400px] flex flex-col transition-all duration-500`}>
        {/* Header - Always show but adapt if in game */}
        <div className="gold-bg text-royal-950 p-4 relative overflow-hidden border-b border-gold-border/30 shadow-md shrink-0">
          <div className="relative z-10 text-left flex justify-between items-end">
            <div>
              <h2 className="text-xl font-black font-serif tracking-tight uppercase leading-none mb-1">
                {gameStep === 'SELECTION' ? 'Language Lab' : gameMode === 'QUIZ' ? 'Grammar Quest' : gameMode === 'MATCH' ? 'Word Master' : 'Culture Bowl'}
              </h2>
              <p className="opacity-70 text-[7px] font-bold tracking-widest uppercase italic leading-none font-sans">
                {gameStep === 'SELECTION' ? 'Heritage Linguistics' : `Ipele: ${difficulty}`}
              </p>
            </div>
            {gameStep !== 'SELECTION' && (
              <div className="text-right">
                <p className="text-[10px] font-black font-serif leading-none">{score}</p>
                <p className="text-[5px] font-black uppercase opacity-60">Pts</p>
              </div>
            )}
          </div>
          <div className="absolute top-0 right-0 opacity-10 text-7xl transform translate-x-3 -translate-y-3">
            {gameMode === 'QUIZ' ? '✍️' : gameMode === 'MATCH' ? '🧩' : gameMode === 'MASOYINBO' ? '🏺' : '🗣️'}
          </div>
        </div>

        {/* Dynamic Navigation Tabs - Hidden during active gameplay "pages" */}
        {showNav && (
          <div className="flex bg-black/40 border-b border-gold-border/10 p-0.5 gap-0.5 shrink-0 animate-fade-in">
            {[
              { id: 'translate', label: 'Translator', icon: '✨' }, 
              { id: 'teach', label: 'Lessons', icon: '📖' }, 
              { id: 'games', label: 'Games', icon: '🎮' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setOutput(''); resetGame(); }}
                className={`flex-1 py-2 rounded-sm font-bold text-[8px] flex flex-col items-center justify-center gap-0.5 transition-all font-sans ${activeTab === tab.id ? 'text-gold-mid bg-white/5 border border-gold-border/20 shadow-sm' : 'text-gold-mid/30 hover:text-gold-mid'}`}
              >
                <span className="text-xs">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>
        )}

        <div className="p-4 flex-1 flex flex-col">
          {activeTab === 'games' ? (
            <div className="flex-1 flex flex-col">
              {/* STAGE 1: SELECTION */}
              {gameStep === 'SELECTION' && (
                <div className="grid grid-cols-1 gap-3 animate-fade-in flex-1">
                  <p className="text-[7px] font-black uppercase text-gold-mid/40 tracking-[0.2em] text-center mb-1">Choose your Challenge</p>
                  <GameTile title="ÌDÁNWÒ GÍRÁMÀ" icon="📝" desc="Grammar & Sentence Quiz" onClick={() => selectGame('QUIZ')} />
                  <GameTile title="ÀṢÀYÀN Ọ̀RỌ̀" icon="🎴" desc="Vocabulary Matching" onClick={() => selectGame('MATCH')} />
                  <GameTile title="MÁṢOYÌNBÓ" icon="🏺" desc="Cultural & Proverb Trivia" onClick={() => selectGame('MASOYINBO')} />
                </div>
              )}

              {/* STAGE 2: DIFFICULTY SELECTION "PAGE" */}
              {gameStep === 'DIFFICULTY' && (
                <div className="space-y-6 animate-fade-in-up flex-1 py-4">
                  <div className="text-center">
                    <h3 className="text-lg font-serif font-black gold-text uppercase tracking-widest mb-1">Select Tier</h3>
                    <p className="text-[7px] font-bold text-gray-500 uppercase tracking-widest">Ipele Eko (Stage of Study)</p>
                  </div>
                  
                  <div className="space-y-3">
                    <DifficultyCard level="Beginner" icon="🌱" desc="Fundamental words and basic daily greetings." onClick={() => selectDifficulty('Beginner')} />
                    <DifficultyCard level="Intermediate" icon="🌿" desc="Standard sentence structure and conversational flow." onClick={() => selectDifficulty('Intermediate')} />
                    <DifficultyCard level="Experts" icon="🌳" desc="Advanced proverbs, rare idioms, and sacred terms." onClick={() => selectDifficulty('Experts')} />
                  </div>

                  <div className="mt-auto pt-4 border-t border-gold-border/10">
                    <button onClick={resetGame} className="w-full text-[8px] font-black uppercase text-gold-mid/30 hover:text-gold-mid transition-all tracking-widest">
                      Return to Selection
                    </button>
                  </div>
                </div>
              )}

              {/* STAGE 3: GAMEPLAY "PAGE" */}
              {gameStep === 'PLAYING' && (
                <div className="flex-1 flex flex-col animate-fade-in py-2">
                  {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                       <div className="w-10 h-10 border-2 border-gold-mid border-t-transparent rounded-full animate-spin"></div>
                       <p className="text-[8px] font-black uppercase text-gold-mid/40 animate-pulse tracking-[0.3em]">Querying the Elders...</p>
                    </div>
                  ) : gameData && (
                    <div className="flex-1 flex flex-col space-y-4 animate-fade-in-up">
                      {/* QUIZ & MASOYINBO INTERFACE */}
                      {(gameMode === 'QUIZ' || gameMode === 'MASOYINBO') && (
                        <div className="space-y-4 flex-1 flex flex-col">
                           <div className="bg-white/5 border border-gold-border/20 p-6 rounded-md text-center relative group min-h-[120px] flex flex-col justify-center">
                              <p className="text-sm font-serif font-black text-white leading-relaxed italic">
                                {gameData.sentence || gameData.question}
                              </p>
                              {gameData.english && (
                                <p className="text-[8px] text-gold-mid/40 mt-3 font-sans font-bold uppercase tracking-widest leading-tight">"{gameData.english}"</p>
                              )}
                              <div className="mt-4"><SpeechButton text={gameData.sentence || gameData.question} size="sm" /></div>
                           </div>

                           <div className="grid grid-cols-1 gap-2.5">
                              {gameData.options.map((opt: string, i: number) => (
                                <button
                                  key={i}
                                  onClick={() => handleAnswer(opt)}
                                  disabled={!!feedback}
                                  className={`p-3.5 text-left rounded-sm border transition-all text-[10px] font-bold font-sans uppercase tracking-widest ${
                                    feedback 
                                      ? opt.toLowerCase() === gameData.answer.toLowerCase()
                                        ? 'bg-green-500/20 border-green-500 text-green-400'
                                        : 'bg-black/20 border-gold-border/5 text-gray-600'
                                      : 'bg-black/20 border-gold-border/10 text-gold-mid hover:border-gold-mid hover:bg-gold-start/10'
                                  }`}
                                >
                                  <span className="opacity-40 mr-2">{String.fromCharCode(65 + i)}.</span> {opt}
                                </button>
                              ))}
                           </div>

                           {feedback && (
                             <div className={`mt-auto p-4 rounded-md border animate-fade-in text-center space-y-2 ${feedback.success ? 'bg-green-500/10 border-green-500/40 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 border-red-500/40'}`}>
                                <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${feedback.success ? 'text-green-400' : 'text-red-400'}`}>{feedback.msg}</p>
                                <p className="text-[8px] text-gray-400 font-sans italic opacity-80 leading-relaxed">"{gameData.explanation}"</p>
                                <Button onClick={() => loadNewRound()} className="w-full mt-3 py-3 text-[9px] font-sans">Continue Journey</Button>
                             </div>
                           )}
                        </div>
                      )}

                      {/* MATCH INTERFACE */}
                      {gameMode === 'MATCH' && (
                        <div className="space-y-6 text-center flex-1 flex flex-col justify-center">
                           <div>
                              <p className="text-[8px] font-black text-gold-mid/40 uppercase tracking-[0.3em] mb-4">Define this term</p>
                              <div className="bg-white/5 p-8 border border-gold-border/20 rounded-md shadow-inner">
                                 <h4 className="text-3xl font-black font-serif gold-text mb-4">{gameData[0]?.yoruba}</h4>
                                 <SpeechButton text={gameData[0]?.yoruba} size="md" />
                              </div>
                           </div>

                           <div className="grid grid-cols-1 gap-2.5">
                              {gameData.map((pair: any) => (
                                <button 
                                  key={pair.id}
                                  onClick={() => handleAnswer(pair.english)}
                                  disabled={!!feedback}
                                  className={`p-4 bg-black/20 border text-[10px] font-black uppercase tracking-widest rounded-sm transition-all ${
                                    feedback
                                      ? pair.english === gameData[0].english
                                        ? 'bg-green-500/20 border-green-500 text-green-400'
                                        : 'bg-black/40 border-gold-border/5 text-gray-700'
                                      : 'border-gold-border/10 text-gold-mid hover:border-gold-mid hover:bg-gold-start/5'
                                  }`}
                                >
                                  {pair.english}
                                </button>
                              ))}
                           </div>

                           {feedback && (
                             <div className="animate-fade-in pt-4 mt-auto">
                                <p className={`text-[10px] font-black uppercase tracking-widest mb-4 ${feedback.success ? 'text-green-400' : 'text-red-400'}`}>{feedback.msg}</p>
                                <Button onClick={() => loadNewRound()} className="w-full py-4 shadow-xl">Next Challenge</Button>
                             </div>
                           )}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Exit Game Button in Playing mode */}
                  {!loading && !feedback && (
                    <button onClick={resetGame} className="mt-auto text-[7px] font-black uppercase text-red-500/30 hover:text-red-500 py-3 transition-colors tracking-widest font-sans">
                      Abort Current Quest
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <textarea 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  className="w-full p-4 bg-black/10 border border-gold-border/15 rounded-sm h-32 text-sm font-sans font-bold text-gold-mid placeholder-gold-mid/10 outline-none resize-none transition-all focus:border-gold-mid" 
                  placeholder={activeTab === 'translate' ? "Enter text to translate into Yoruba..." : "Inquire about a cultural concept..."}
                ></textarea>
              </div>
              <Button onClick={handleTranslate} isLoading={loading} className="w-full py-4 text-[10px] font-sans shadow-lg">
                {activeTab === 'translate' ? 'Ignite Translation' : 'Consult Archives'}
              </Button>
              
              {output && (
                <div className="bg-black/40 rounded-sm p-4 border border-gold-border/10 relative animate-fade-in-up">
                    <div className="absolute top-4 right-4"><SpeechButton text={output} size="sm" /></div>
                    <div className="text-[7px] font-black text-gold-start/40 uppercase tracking-[0.2em] mb-2 leading-none font-sans">Oracle Transcription</div>
                    <div className="text-[12px] font-sans text-gold-mid leading-relaxed font-bold tracking-tight whitespace-pre-wrap">
                        {output}
                    </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GameTile = ({ title, icon, desc, onClick }: any) => (
    <button onClick={onClick} className="flex items-center gap-4 p-5 rounded-md bg-black/40 border border-gold-border/20 hover:border-gold-mid transition-all text-left group shadow-xl hover:bg-gold-start/[0.03]">
        <div className="w-12 h-12 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform bg-gold-start/5 rounded-sm border border-gold-border/10">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[14px] font-black gold-text font-serif tracking-tighter uppercase block mb-0.5 truncate">{title}</span>
          <span className="text-[7px] font-black text-gray-500 uppercase tracking-widest block opacity-60 font-sans">{desc}</span>
        </div>
        <span className="text-[10px] text-gold-mid/20 group-hover:text-gold-mid group-hover:translate-x-1 transition-all">❯</span>
    </button>
);

const DifficultyCard = ({ level, desc, icon, onClick }: any) => (
  <button onClick={onClick} className="w-full p-5 rounded-md bg-black/40 border border-gold-border/10 text-left hover:border-gold-mid group transition-all flex items-center gap-5 shadow-lg active:scale-[0.98]">
    <div className={`w-10 h-10 rounded-sm flex items-center justify-center text-xl bg-gold-start/5 border border-gold-border/10 group-hover:border-gold-mid transition-colors`}>
      {icon}
    </div>
    <div className="flex-1">
      <h4 className={`text-[13px] font-black font-serif uppercase tracking-[0.1em] mb-0.5 ${level === 'Experts' ? 'gold-text' : 'text-white'}`}>{level}</h4>
      <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest font-sans opacity-70 leading-tight">{desc}</p>
    </div>
    <div className={`w-2 h-2 rounded-full ${level === 'Beginner' ? 'bg-blue-400' : level === 'Intermediate' ? 'bg-gold-start' : 'bg-red-500'} shadow-[0_0_10px_currentColor] opacity-30 group-hover:opacity-100`}></div>
  </button>
);
