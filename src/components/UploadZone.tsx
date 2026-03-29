import React, { useRef } from 'react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onRemove: () => void;
}

export default function UploadZone({ onFileSelect, selectedFile, onRemove }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-accent', 'bg-accent/3');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('border-accent', 'bg-accent/3');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-accent', 'bg-accent/3');
    const file = e.dataTransfer.files[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="animate-fade-up [animation-delay:0.3s]">
      {!selectedFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="border-[1.5px] border-dashed border-border rounded-xl p-[56px_32px] text-center cursor-pointer transition-all duration-200 bg-surface relative mb-6 hover:border-accent hover:bg-accent/[0.03] group"
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
            }}
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="hidden" 
          />
          <div className="w-14 h-14 mx-auto mb-5 border-[1.5px] border-border rounded-xl flex items-center justify-center text-2xl bg-surface2 transition-all duration-200 group-hover:border-accent group-hover:bg-accent/[0.08]">
            📄
          </div>
          <h3 className="font-syne font-bold text-[17px] mb-2">Drop your statement here</h3>
          <p className="text-muted text-[13px] font-light">or <span className="text-accent cursor-pointer">browse to upload</span></p>
          <p className="text-muted text-[13px] font-light mt-2">PDF, PNG, JPG — supports large multi-page annual statements</p>
          
          <div className="flex gap-2 flex-wrap justify-center mt-5">
            {['LLOYDS', 'HSBC', 'MONZO', 'BARCLAYS', 'NATWEST', 'SANTANDER', '+ MORE'].map(bank => (
              <span key={bank} className="font-mono text-[10px] bg-surface2 border border-border text-muted px-2.5 py-1 rounded tracking-[0.5px]">
                {bank}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-lg p-[16px_20px] flex items-center gap-3.5 mb-5 animate-fade-up">
          <div className="w-10 h-10 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center text-lg shrink-0">
            {selectedFile.type.includes('pdf') ? '📄' : '🖼️'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-mono text-xs whitespace-nowrap overflow-hidden text-ellipsis mb-1">
              {selectedFile.name}
            </div>
            <div className="text-[11px] text-muted">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="text-muted text-lg p-1 hover:text-danger hover:bg-transparent leading-none transition-colors"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
