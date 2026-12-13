import React from 'react';
import { Workflow } from 'lucide-react';

export function Logo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm`}
      >
        <Workflow className="w-4 h-4" />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`${textSize} font-semibold tracking-tight text-slate-900 dark:text-slate-100`}
        >
          FlowMap
        </span>
        {showTagline && (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Architecture Designer
          </span>
        )}
      </div>
    </div>
  );
}
