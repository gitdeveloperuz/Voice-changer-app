import React, { useState, useEffect, useRef } from 'react';
import { VOICES, LANGUAGES, MOODS } from './constants';
import { Voice } from './types';
import { generateSpeech, playAudio } from './services/geminiService';
import Loader from './components/Loader';
import Visualizer from './components/Visualizer';
import DonationModal from './components/DonationModal';

// --- Web Speech API Typings --- //
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: Event) => void;
  onend: () => void;
}
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [filteredVoices, setFilteredVoices] = useState<Voice[]>(VOICES.filter(v => v.language === 'en'));
  const [selectedVoice, setSelectedVoice] = useState<Voice>(VOICES[0]);
  const [selectedMood, setSelectedMood] = useState<string>(MOODS[1]);
  const [speed, setSpeed] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Effect for liquid glass cursor
  useEffect(() => {
    const cursor = document.getElementById('cursor');
    const cursorFollower = document.getElementById('cursor-follower');
    if (!cursor || !cursorFollower) return;

    const moveCursor = (e: MouseEvent) => {
        cursor.style.top = `${e.clientY}px`;
        cursor.style.left = `${e.clientX}px`;
        cursorFollower.style.top = `${e.clientY}px`;
        cursorFollower.style.left = `${e.clientX}px`;
    };
    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, []);

  // Effect to filter voices when language changes
  useEffect(() => {
    const newFilteredVoices = selectedLanguage === 'all'
      ? VOICES
      : VOICES.filter(v => v.language === selectedLanguage);
    setFilteredVoices(newFilteredVoices);
    if (newFilteredVoices.length > 0 && !newFilteredVoices.find(v => v.id === selectedVoice.id && v.name === selectedVoice.name)) {
      setSelectedVoice(newFilteredVoices[0]);
    }
  }, [selectedLanguage, selectedVoice]);

  // Effect to set initial prompt based on language
  useEffect(() => {
    const prompts: {[key: string]: string} = {
      en: 'Say cheerfully: Have a wonderful day!',
      ru: 'Скажи бодро: Хорошего дня!',
      uz: 'Quvnoq holda ayting: Kunningiz ajoyib o‘tsin!',
      all: 'Say cheerfully: Have a wonderful day!',
    };
    setPrompt(prompts[selectedLanguage]);
  }, [selectedLanguage]);

  const handleSpeak = async () => {
    if (!prompt) return;
    setIsProcessing(true);
    setError(null);
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
    }
    setAnalyserNode(null);

    let textToGenerate = prompt;
    if (selectedMood !== 'Normal' && !prompt.toLowerCase().includes(selectedMood.toLowerCase())) {
        textToGenerate = `Say ${selectedMood.toLowerCase()}: ${prompt}`;
    }

    try {
      const base64Audio = await generateSpeech(textToGenerate, selectedVoice.id);
      const { analyser, audioContext } = await playAudio(base64Audio, speed);
      setAnalyserNode(analyser);
      audioContextRef.current = audioContext;
    } catch (e: any) {
      setError(e.message || 'An unknown error occurred.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecord = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const languageInfo = LANGUAGES.find(l => l.code === selectedLanguage);
    if (!SpeechRecognitionAPI || !languageInfo || !languageInfo.speechLangCode) {
      setError("Speech recognition is not supported in your browser or for the selected language.");
      return;
    }

    recognitionRef.current = new SpeechRecognitionAPI();
    recognitionRef.current.lang = languageInfo.speechLangCode;
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    
    recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            }
        }
        if (finalTranscript) {
           setPrompt(prev => prev ? `${prev.trim()} ${finalTranscript}` : finalTranscript);
        }
    };
    
    recognitionRef.current.onend = () => {
        setIsRecording(false);
        if (prompt.trim()) {
            handleSpeak();
        }
    };

    recognitionRef.current.onerror = (event: any) => {
        setError(event.error || "An error occurred during recognition.");
        setIsRecording(false);
    };

    setPrompt('');
    recognitionRef.current.start();
    setIsRecording(true);
    setError(null);
  };

  const glowStyle = { '--glow-color': `var(--color-${selectedVoice.color})` } as React.CSSProperties;

  const colorStyles = `
    :root {
      --color-cyan: #22d3ee; --color-fuchsia: #d946ef; --color-lime: #a3e635; --color-amber: #f59e0b;
      --color-sky: #38bdf8; --color-red: #f87171; --color-emerald: #34d399; --color-rose: #fb7185;
      --color-indigo: #6366f1; --color-teal: #14b8a6; --color-orange: #f97316; --color-purple: #a855f7;
    }
  `;
  
  return (
    <>
      <style>{colorStyles}</style>
      <div className="min-h-screen font-sans p-4 flex items-center justify-center text-white">
        <div className="w-full max-w-sm bg-black/30 backdrop-blur-3xl border border-t-white/20 border-l-white/20 border-b-white/10 border-r-white/10 rounded-[40px] shadow-2xl shadow-black/50 p-2 mx-auto">
          <div className="w-full h-full bg-black/20 rounded-[32px] p-6 flex flex-col" style={{...glowStyle, backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.08), transparent 50%)'}}>

            <header className="text-center mb-6">
              <h1 className="text-2xl font-bold tracking-wider text-white" style={{ textShadow: '0 0 12px var(--glow-color)' }}>
                Voice changer and recorder
              </h1>
            </header>

            <main className="flex-grow space-y-4 overflow-y-auto pr-2 -mr-2" style={{maxHeight: 'calc(100vh - 220px)'}}>
              <textarea
                id="prompt"
                rows={3}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3 focus:ring-2 transition-all text-sm placeholder-gray-400"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Type or record..."
                style={{ borderColor: 'var(--glow-color)', ringColor: 'var(--glow-color)' }}
              />

              <div className="grid grid-cols-2 gap-4">
                <select id="language" className="w-full bg-black/20 border border-white/10 rounded-xl p-2 text-sm focus:ring-2" value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)} style={{ borderColor: 'var(--glow-color)', ringColor: 'var(--glow-color)' }}>
                  {LANGUAGES.slice(1).map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                </select>
                <select id="mood" className="w-full bg-black/20 border border-white/10 rounded-xl p-2 text-sm focus:ring-2" value={selectedMood} onChange={(e) => setSelectedMood(e.target.value)} style={{ borderColor: 'var(--glow-color)', ringColor: 'var(--glow-color)' }}>
                  {MOODS.map(mood => <option key={mood} value={mood}>{mood}</option>)}
                </select>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                {filteredVoices.map(voice => (
                  <button key={`${voice.id}-${voice.name}`} onClick={() => setSelectedVoice(voice)} className={`p-2 rounded-lg text-center transition-all duration-200 ease-in-out border border-transparent hover:border-white/20 ${selectedVoice.id === voice.id && selectedVoice.name === voice.name ? 'ring-2' : ''}`} style={{ ringColor: 'var(--glow-color)' }}>
                    <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center text-lg font-bold bg-${voice.color}-500/20 text-${voice.color}-300`}>
                      {voice.avatar}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <input id="speed" type="range" min="0.5" max="2" step="0.1" value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))} className="w-full h-2 bg-gray-700/50 rounded-lg appearance-none cursor-pointer accent-[var(--glow-color)]"/>
                <div className="text-xs text-center text-gray-400 mt-1">Speed: {speed.toFixed(2)}x</div>
              </div>
            </main>

            <footer className="mt-4 pt-4 border-t border-white/10">
                <div className="h-20 w-full mb-4">
                  <Visualizer analyserNode={analyserNode} color={selectedVoice.color} />
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={handleRecord} className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-500 shadow-lg shadow-red-500/50 animate-pulse' : 'bg-white/10'}`} style={{ backgroundColor: !isRecording ? 'var(--glow-color)' : '', boxShadow: !isRecording ? `0 0 15px var(--glow-color)` : '' }}>
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c.49 0 .9.38.94.88l.05.12v2c0 3.53-2.61 6.43-6 6.92V21h4c.55 0 1 .45 1 1s-.45 1-1 1H7c-.55 0-1-.45-1-1s.45-1 1-1h4v-1.08c-3.39-.49-6-3.39-6-6.92v-2c0-.55.45-1 1-1s1 .45 1 1v2c0 2.76 2.24 5 5 5s5-2.24 5-5v-2c0-.55.45-1 1-1z"/></svg>
                    </button>
                    <button onClick={handleSpeak} disabled={isProcessing || isRecording} className="flex-grow h-16 rounded-full flex items-center justify-center gap-2 disabled:bg-gray-600 text-white font-bold text-lg transition disabled:shadow-none" style={{ backgroundColor: isProcessing || isRecording ? undefined : `var(--glow-color)`, boxShadow: isProcessing || isRecording ? undefined : `0 0 20px var(--glow-color)` }}>
                        {isProcessing ? <><Loader className="w-6 h-6" /> Processing</> : 'Speak'}
                    </button>
                </div>
                {error && <div className="text-red-400 text-xs text-center mt-2 px-2" role="alert">{error}</div>}
                <div className="text-center mt-4">
                    <button onClick={() => setIsDonationModalOpen(true)} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
                        Support the Developer ❤️
                    </button>
                </div>
            </footer>
          </div>
        </div>
      </div>
      <DonationModal isOpen={isDonationModalOpen} onClose={() => setIsDonationModalOpen(false)} color={selectedVoice.color} />
    </>
  );
};

export default App;