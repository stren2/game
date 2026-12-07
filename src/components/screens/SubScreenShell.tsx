import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface SubScreenShellProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightMeta?: React.ReactNode;
  children: React.ReactNode;
}

export const SubScreenShell: React.FC<SubScreenShellProps> = ({
  title,
  subtitle,
  onBack,
  rightMeta,
  children,
}) => {
  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-[#1a0d08]/92 backdrop-blur-[2px]">
      {/* Ornate Sub-screen Title Bar */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 bg-gradient-to-b from-[#331c10] to-[#1a0d07] border-b border-[#b8924d] shadow-md">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="h-8 px-2.5 rounded-[5px] hud-plate flex items-center gap-1 text-xs font-bold text-[#f7dca0] hover:brightness-115 active:scale-95 transition-all shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-[15px] font-bold text-[#fde69e] leading-tight truncate text-stroke-sm">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[10.5px] text-amber-200/75 leading-tight truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {rightMeta && <div className="shrink-0">{rightMeta}</div>}
      </div>

      {/* Scrollable Screen Body */}
      <div className="flex-1 min-h-0 overflow-y-auto shinobi-scroll px-3 py-2.5 space-y-3">
        {children}
      </div>
    </div>
  );
};
