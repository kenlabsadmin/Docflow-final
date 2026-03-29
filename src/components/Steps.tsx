import React from 'react';

interface StepsProps {
  activeStep: number;
}

export default function Steps({ activeStep }: StepsProps) {
  const steps = [
    { id: 1, label: 'Upload' },
    { id: 2, label: 'Extract' },
    { id: 3, label: 'Download' },
  ];

  return (
    <div className="flex gap-0 mb-10 animate-fade-down [animation-delay:0.2s]">
      {steps.map((step, idx) => (
        <div 
          key={step.id} 
          className={`
            flex items-center gap-2 font-mono text-[11px] p-[8px_16px_8px_0] relative
            ${activeStep === step.id ? 'text-accent' : activeStep > step.id ? 'text-accent2' : 'text-muted'}
            ${idx !== steps.length - 1 ? "after:content-['→'] after:ml-2 after:text-border" : ''}
          `}
        >
          <div className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[9px] shrink-0">
            {step.id}
          </div>
          {step.label}
        </div>
      ))}
    </div>
  );
}
