import { useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

export default function Toast({ message, onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-primary text-cream-light px-5 py-4 rounded-card shadow-soft-hover border border-accent/20 max-w-sm animate-float slide-active">
      <div className="p-2 bg-accent/20 text-accent rounded-full shrink-0">
        <Sparkles className="w-5 h-5" />
      </div>
      <div className="flex-1 text-sm font-medium">
        {message}
      </div>
      <button 
        onClick={onClose} 
        className="p-1 text-cream/60 hover:text-cream-light hover:bg-cream/10 rounded-full transition-colors duration-150"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
