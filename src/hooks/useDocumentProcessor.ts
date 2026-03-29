import { useState } from 'react';
import { BankInfo, Transaction } from '@/lib/types';
import { extractTextFromPdf, fileToBase64 } from '@/lib/pdf-processor';
import { downloadExcel } from '@/lib/excel-generator';

export interface Log {
  ts: string;
  msg: string;
  type: 'active' | 'done' | 'info';
}

const CHUNK_SIZE = 3;
const CONCURRENCY_LIMIT = 3;

export function useDocumentProcessor() {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<Log[]>([]);
  const [results, setResults] = useState<{ transactions: Transaction[]; bankInfo: BankInfo } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addLog = (msg: string, type: 'active' | 'done' | 'info' = 'active') => {
    const ts = new Date().toTimeString().slice(0, 8);
    setLogs(prev => [...prev, { ts, msg, type }]);
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setError(null);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
  };

  const processFile = async () => {
    if (!selectedFile) return;
    
    setProcessing(true);
    setResults(null);
    setError(null);
    setLogs([]);
    setProgress(0);
    setActiveStep(2);

    try {
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      if (selectedFile.size > MAX_FILE_SIZE) {
        throw new Error('File is too large. Please upload a file smaller than 10MB.');
      }

      const isImage = selectedFile.type.startsWith('image/');
      let allTx: Transaction[] = [];
      let bankInfo: BankInfo = { 
        bank: 'Unknown', 
        period: 'Unknown', 
        totalOut: 0,
        currency: 'GBP',
        symbol: '£'
      };

      if (isImage) {
        addLog('Processing image…');
        setProgress(10);
        
        // Simulate some steps for better UX
        setTimeout(() => {
          addLog('Optimizing image for AI…');
          setProgress(25);
        }, 600);
        
        setTimeout(() => {
          addLog('Analysing layout & text structures…');
          setProgress(45);
        }, 1200);

        const b64 = await fileToBase64(selectedFile);
        addLog('Sending to AI for extraction…');
        setProgress(60);
        
        const resp = await fetch('/api/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isImage: true,
            imageBase64: b64,
            imageType: selectedFile.type
          })
        });

        if (!resp.ok) {
          const errData = await resp.json();
          throw new Error(errData.error || `API error: ${resp.status}`);
        }
        
        const data = await resp.json();
        const newTx = data.transactions || [];
        
        addLog('Finalising results…');
        setProgress(90);

        bankInfo = {
          bank: data.bank || 'Unknown',
          period: data.period || 'Unknown',
          totalOut: newTx.filter((t: any) => t.type.toLowerCase() === 'debit').reduce((sum: number, t: any) => sum + (t.amount || 0), 0),
          currency: 'GBP',
          symbol: '£'
        };
        setResults({ transactions: newTx, bankInfo });
        addLog(`✓ Done — ${newTx.length} transactions extracted`, 'done');
        setProgress(100);
      } else {
        addLog('Reading PDF…');
        setProgress(5);
        const { pages, numPages } = await extractTextFromPdf(selectedFile);
        
        const MAX_PAGES = 50;
        if (numPages > MAX_PAGES) {
          throw new Error(`This document has ${numPages} pages. To prevent errors, please upload a statement with 50 pages or fewer.`);
        }

        addLog(`${numPages} page${numPages > 1 ? 's' : ''} detected — processing…`);
        setProgress(10);

        const chunks = [];
        for (let i = 0; i < pages.length; i += CHUNK_SIZE) {
          chunks.push({
            text: pages.slice(i, i + CHUNK_SIZE).join('\n\n--- PAGE BREAK ---\n\n'),
            start: i + 1,
            end: Math.min(i + CHUNK_SIZE, pages.length)
          });
        }

        let completedChunks = 0;

        const processChunk = async (chunk: any, index: number) => {
          try {
            addLog(`Extracting pages ${chunk.start}–${chunk.end}…`);
            
            const resp = await fetch('/api/extract', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                text: chunk.text,
                isFirst: index === 0,
                bank: index === 0 ? '' : bankInfo.bank
              })
            });

            if (!resp.ok) {
              const errData = await resp.json();
              throw new Error(errData.error || `API error: ${resp.status}`);
            }
            
            const result = await resp.json();
            
            if (index === 0) {
              bankInfo.bank = result.bank || 'Unknown';
              bankInfo.period = result.period || 'Unknown';
            }

            const n = result.transactions?.length || 0;
            if (n > 0) {
              const batchTx = result.transactions;
              allTx = [...allTx, ...batchTx];
              bankInfo.totalOut = allTx
                .filter(t => t.type.toLowerCase() === 'debit')
                .reduce((sum, t) => sum + (t.amount || 0), 0);

              setResults({ transactions: [...allTx], bankInfo: { ...bankInfo } });
              setActiveStep(3);
              addLog(`✓ Pages ${chunk.start}–${chunk.end}: ${n} transactions found`, 'done');
            } else {
              addLog(`Pages ${chunk.start}–${chunk.end}: no transactions found`, 'info');
            }
          } finally {
            completedChunks++;
            setProgress(Math.min(95, 10 + Math.round((completedChunks / chunks.length) * 85)));
          }
        };

        const executeWithLimit = async (tasks: any[], limit: number) => {
          const results = [];
          const executing: any[] = [];
          for (const task of tasks) {
            const p = task();
            results.push(p);
            if (limit <= tasks.length) {
              const e = p.then(() => executing.splice(executing.indexOf(e), 1));
              executing.push(e);
              if (executing.length >= limit) {
                await Promise.race(executing);
              }
            }
          }
          return Promise.all(results);
        };

        const tasks = chunks.map((chunk, i) => () => processChunk(chunk, i));
        
        if (tasks.length > 0) {
          await tasks[0]();
        }
        
        if (tasks.length > 1) {
          await executeWithLimit(tasks.slice(1), CONCURRENCY_LIMIT);
        }

        if (allTx.length === 0) throw new Error('No transactions found in this document.');
        addLog(`✓ All pages processed — ${allTx.length} total transactions`, 'done');
        setProgress(100);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Processing failed');
      setActiveStep(1);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (results) {
      downloadExcel(results.transactions, results.bankInfo);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResults(null);
    setLogs([]);
    setProgress(0);
    setActiveStep(1);
    setError(null);
  };

  const updateBankInfo = (updates: Partial<BankInfo>) => {
    if (results) {
      setResults({
        ...results,
        bankInfo: { ...results.bankInfo, ...updates }
      });
    }
  };

  const updateTransaction = (idx: number, updates: Partial<Transaction>) => {
    if (results) {
      const newTx = [...results.transactions];
      const current = newTx[idx];
      
      // Ensure amount is a number if it's being updated
      if ('amount' in updates && typeof updates.amount === 'string') {
        updates.amount = parseFloat(updates.amount) || 0;
      }

      newTx[idx] = { ...current, ...updates };
      
      // Recalculate totalOut if amount or type changed
      const totalOut = newTx
        .filter(t => t.type.toLowerCase() === 'debit')
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

      setResults({
        transactions: newTx,
        bankInfo: { ...results.bankInfo, totalOut }
      });
    }
  };

  return {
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
    onUpdateBankInfo: updateBankInfo,
    onUpdateTransaction: updateTransaction
  };
}
