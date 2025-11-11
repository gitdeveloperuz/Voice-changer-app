import React, { useState } from 'react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  color: string;
}

const addresses = {
  ETH: '0xbaa74e0d5448b354fcaf79bb080edd80cbc8e5b8',
  TRC20: 'TMViG3DWAwEXk8qepqby34Yyp36zRXBuPj',
  BTC: '18hf5yTRVf5DgEkBq9JHXupigdG7EvF8cb',
};

const DonationModal: React.FC<DonationModalProps> = ({ isOpen, onClose, color }) => {
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };
  
  const glowStyle = { '--glow-color': `var(--color-${color})` } as React.CSSProperties;
  const buttonBg = `bg-${color}-600`;
  const buttonHoverBg = `hover:bg-${color}-500`;

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
      onClick={onClose}
    >
      <div 
        className="relative bg-black/40 backdrop-blur-3xl border border-t-white/20 border-l-white/20 border-b-white/10 border-r-white/10 rounded-2xl p-6 sm:p-8 w-full max-w-md text-white shadow-2xl shadow-black/50" 
        onClick={(e) => e.stopPropagation()}
        style={glowStyle}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors text-2xl">&times;</button>
        <h2 className="text-2xl font-bold text-center mb-6 text-white" style={{ textShadow: '0 0 12px var(--glow-color)' }}>
          Support the Developer
        </h2>
        <div className="space-y-4">
          {Object.entries(addresses).map(([key, value]) => (
            <div key={key} className="bg-black/20 border border-white/10 p-3 rounded-lg">
              <p className="text-sm font-bold mb-1 text-gray-300">{key} Address</p>
              <div className="flex items-center gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={value} 
                  className="bg-transparent text-gray-400 text-xs sm:text-sm w-full outline-none"
                />
                <button 
                  onClick={() => handleCopy(key, value)} 
                  className={`text-sm px-3 py-1 rounded-md transition-all text-white ${copied === key ? 'bg-emerald-500' : `${buttonBg} ${buttonHoverBg}`}`}
                >
                  {copied === key ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 text-center mt-6">
          Your support helps keep this project alive. Thank you! ❤️
        </p>
      </div>
    </div>
  );
};

export default DonationModal;