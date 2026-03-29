import React, { useRef, useEffect } from 'react';

interface Log {
  ts: string;
  msg: string;
  type: 'active' | 'done' | 'info';
}

interface ProcessingPanelProps {
  logs: Log[];
  progress: number;
}

export default function ProcessingPanel({ logs, progress }: ProcessingPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-surface border border-border rounded-xl p-8 mb-6 animate-fade-up">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-5 h-5 border-2 border-border border-t-accent rounded-full animate-spin-slow shrink-0" />
        <h3 className="font-syne font-bold text-[15px]">Processing your document…</h3>
      </div>
      
      <div 
        ref={scrollRef}
        className="font-mono text-xs text-muted leading-[2] mb-4 max-h-[200px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent"
      >
        {logs.map((log, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-2.5 animate-fade-in ${
              log.type === 'done' ? 'text-accent2' : 
              log.type === 'active' ? 'text-foreground' : ''
            }`}
          >
            <span className="text-border text-[10px] shrink-0 mt-0.5">{log.ts}</span>
            <span className="msg">{log.msg}</span>
          </div>
        ))}
      </div>

      <div className="h-1 bg-border rounded-full overflow-hidden">
        <div 
          className="h-full bg-accent transition-all duration-500 ease-out" 
          style={{ width: `${progress}%` }} 
        />
      </div>
    </div>
  );
}
