import React from 'react';
import TranslatedText from '@/components/custom/TranslatedText';
import { Droplet } from 'lucide-react';

interface LoaderProps {
  className?: string;
  size?: number | string;
  text?: string;
}

const CustomLoader: React.FC<LoaderProps> = ({ className = '', size = 56, text }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-5 text-red-600 ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Outer subtle track */}
        <div 
          className="absolute border-[1.5px] border-gray-100 rounded-full"
          style={{ width: size, height: size }}
        ></div>
        
        {/* Sleek spinning primary ring */}
        <div 
          className="absolute rounded-full border-[2px] border-transparent border-t-current animate-spin"
          style={{ width: size, height: size, animationDuration: '1s' }}
        ></div>

        {/* Elegant reverse-spinning inner ring */}
        <div 
          className="absolute rounded-full border-[1.5px] border-transparent border-b-current opacity-50 animate-spin"
          style={{ width: Number(size) * 0.7, height: Number(size) * 0.7, animationDirection: 'reverse', animationDuration: '1.5s' }}
        ></div>
        
        {/* Center static premium logo */}
        <div className="relative drop-shadow-[0_0_8px_rgba(220,38,38,0.4)] animate-pulse">
          <Droplet size={Number(size) * 0.35} fill="currentColor" strokeWidth={0} />
        </div>
      </div>
      
      {text && (
        <span className="text-xs md:text-sm font-semibold text-gray-400 tracking-[0.25em] uppercase">
          <TranslatedText text={text} />
        </span>
      )}
    </div>
  );
};

export default CustomLoader;