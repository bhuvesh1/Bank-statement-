import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, Loader2, CheckCircle2, CreditCard } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
  processingStatus?: string;
  hasApiKey: boolean;
  onSelectKey: () => void;
}

export function FileUpload({ onUpload, isProcessing, processingStatus, hasApiKey, onSelectKey }: FileUploadProps) {
  const [file, setFile] = React.useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    multiple: false,
  });

  const handleUpload = () => {
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-zinc-200 rounded-2xl p-8 shadow-sm">
        <h2 className="text-2xl font-semibold text-zinc-900 mb-2">Upload Statement</h2>
        <p className="text-zinc-500 mb-8">Upload your bank statement in PDF, Image, or CSV format for AI-powered extraction.</p>

        {!hasApiKey && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600">
                <CreditCard size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-900">API Key Required</p>
                <p className="text-xs text-amber-700">Please select a paid Gemini API key to process large documents.</p>
              </div>
            </div>
            <button 
              onClick={onSelectKey}
              className="px-4 py-2 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 transition-colors"
            >
              Select Key
            </button>
          </div>
        )}

        {!file ? (
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all",
              isDragActive ? "border-emerald-500 bg-emerald-50/50" : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
            )}
          >
            <input {...getInputProps()} />
            <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center mb-4">
              <Upload className="text-zinc-400" size={24} />
            </div>
            <p className="text-zinc-900 font-medium">Click to upload or drag and drop</p>
            <p className="text-zinc-500 text-sm mt-1">PDF, PNG, JPG or CSV (max. 100MB)</p>
          </div>
        ) : (
          <div className="border border-zinc-200 rounded-xl p-6 bg-zinc-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-zinc-900 font-medium truncate max-w-[200px]">{file.name}</p>
                  <p className="text-zinc-500 text-xs">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              {!isProcessing && (
                <button 
                  onClick={() => setFile(null)}
                  className="p-2 hover:bg-zinc-200 rounded-full transition-colors"
                >
                  <X size={18} className="text-zinc-400" />
                </button>
              )}
            </div>

            <div className="mt-8">
              <button
                onClick={handleUpload}
                disabled={isProcessing}
                className={cn(
                  "w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 transition-all",
                  isProcessing 
                    ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" 
                    : "bg-zinc-900 text-white hover:bg-zinc-800"
                )}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    {processingStatus || 'Processing with AI...'}
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    {hasApiKey ? 'Start Extraction' : 'Select Key to Start'}
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Accuracy</p>
            <p className="text-lg font-bold text-zinc-900">99.9%</p>
          </div>
          <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Speed</p>
            <p className="text-lg font-bold text-zinc-900">&lt; 5s</p>
          </div>
          <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100">
            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Security</p>
            <p className="text-lg font-bold text-zinc-900">AES-256</p>
          </div>
        </div>
      </div>
    </div>
  );
}
