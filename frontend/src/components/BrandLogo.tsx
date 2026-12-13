import React from 'react';
import { Layers } from 'lucide-react';

export const BrandLogo: React.FC<{ light?: boolean; size?: 'sm' | 'md' | 'lg' }> = ({
  light = false,
  size = 'md',
}) => {
  const iconBox =
    size === 'lg' ? 'h-10 w-10' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const titleSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none group">
      <div
        className={`${iconBox} relative rounded-xl bg-gradient-to-br from-[#0F2942] via-[#1E3A8A] to-[#2563EB] flex items-center justify-center shadow-md shadow-blue-950/30 ring-1 ring-amber-400/40 transition-transform duration-200 group-hover:scale-105`}
      >
        <Layers className="text-amber-300 h-4 w-4" />
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-amber-400 ring-2 ring-[#0B1526]" />
      </div>
      <div className="leading-tight">
        <span
          className={`font-extrabold tracking-tight ${titleSize} ${
            light ? 'text-white' : 'text-[#0B1526]'
          }`}
        >
          Build<span className={light ? 'text-amber-400' : 'text-[#2563EB]'}>Track</span>
        </span>
        <span
          className={`block text-[10px] font-semibold tracking-[0.2em] uppercase ${
            light ? 'text-amber-200/75' : 'text-amber-700/80'
          }`}
        >
          Enterprise PK
        </span>
      </div>
    </div>
  );
};
