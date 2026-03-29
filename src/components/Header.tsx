import React from 'react';

export default function Header() {
  return (
    <header className="flex items-start justify-between mb-14 animate-fade-down">
      <div className="font-syne font-extrabold text-[22px] tracking-[-0.5px]">
        Doc<span className="text-accent">Flow</span>
      </div>
      <div className="font-mono text-[10px] font-medium bg-accent/10 text-accent border border-accent/20 px-[10px] py-[4px] rounded-full tracking-[0.5px] mt-1">
        DEMO v2.0 (Next.js)
      </div>
    </header>
  );
}
