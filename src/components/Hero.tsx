import React from 'react';

export default function Hero() {
  return (
    <div className="mb-12 animate-fade-down [animation-delay:0.1s]">
      <h1 className="font-syne font-extrabold text-[clamp(36px,6vw,58px)] leading-[1.0] tracking-[-2px] mb-4">
        PDF statements<br />into <em className="not-italic text-accent">clean Excel</em><br />— automatically.
      </h1>
      <p className="text-muted text-[15px] font-light leading-[1.7] max-w-[480px]">
        Upload any bank statement — including large annual ones with 150+ transactions. 
        DocFlow processes every page, extracts every line, and delivers a formatted 
        Excel file ready to use.
      </p>
    </div>
  );
}
