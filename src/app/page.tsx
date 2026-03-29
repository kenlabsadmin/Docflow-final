'use client';

import React from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Steps from '@/components/Steps';
import UploadZone from '@/components/UploadZone';
import ProcessingPanel from '@/components/ProcessingPanel';
import ResultsPanel from '@/components/ResultsPanel';
import InfoCards from '@/components/InfoCards';
import { useDocumentProcessor } from '@/hooks/useDocumentProcessor';

export default function Home() {
  const {
    activeStep,
    selectedFile,
    processing,
    progress,
    logs,
    results,
    error,
    handleFileSelect,
    handleRemoveFile,
    processFile,
    handleDownload,
    handleReset,
    onUpdateBankInfo,
    onUpdateTransaction
  } = useDocumentProcessor();

  return (
    <main className="max-w-[900px] mx-auto p-[40px_24px_80px] relative z-10 font-sans">
      <Header />
      <Hero />
      <Steps activeStep={activeStep} />

      {!results && !processing && (
        <>
          <UploadZone 
            onFileSelect={handleFileSelect} 
            selectedFile={selectedFile} 
            onRemove={handleRemoveFile} 
          />

          <button 
            onClick={processFile}
            disabled={!selectedFile}
            className="w-full bg-accent text-background border-none rounded-xl p-[18px_32px] font-syne font-bold text-[15px] cursor-pointer tracking-[0.3px] transition-all hover:bg-[#d8ff45] hover:-translate-y-px active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2.5 mb-4 animate-fade-up [animation-delay:0.4s]"
          >
            <span>⚡</span> Extract & Categorise
          </button>
        </>
      )}

      {error && (
        <div className="bg-danger/5 border border-danger/20 rounded-xl p-[20px_24px] mb-5 animate-fade-up">
          <strong className="text-danger block font-syne mb-1.5 tracking-tight">⚠ Processing Error</strong>
          <span className="text-[#ff9999] text-[13px]">{error}</span>
        </div>
      )}

      {processing && (
        <ProcessingPanel logs={logs} progress={progress} />
      )}

      {results && (
        <ResultsPanel 
          transactions={results.transactions} 
          bankInfo={results.bankInfo}
          onDownload={handleDownload}
          onReset={handleReset}
          onUpdateBankInfo={onUpdateBankInfo}
          onUpdateTransaction={onUpdateTransaction}
          isProcessing={processing}
        />
      )}

      <InfoCards />
    </main>
  );
}
