import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Upload({ onDataReceived }) {
  const [status, setStatus] = useState('idle'); // idle, uploading, ocr, ai, error
  const [errorMsg, setErrorMsg] = useState('');

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];

    setStatus('uploading');
    setErrorMsg('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      // In a real scenario we might stream the status. For now we use generic steps.
      setTimeout(() => { if (status !== 'error') setStatus('ocr'); }, 1500);
      setTimeout(() => { if (status !== 'error') setStatus('ai'); }, 3500);
      
      const response = await fetch('http://localhost:5001/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Upload failed');
      }

      const data = await response.json();
      onDataReceived(data);

    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'An unexpected error occurred');
      setStatus('error');
    }
  }, [onDataReceived, status]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 text-center shadow-2xl relative overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {status === 'idle' || status === 'error' ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            {...getRootProps()}
            className={`cursor-pointer border-2 border-dashed rounded-[2rem] p-16 transition-all duration-300 relative group overflow-hidden ${
              isDragActive ? 'border-blue-400 bg-blue-500/10 scale-[1.02]' : 'border-white/20 hover:border-blue-500/50 hover:bg-white/5'
            }`}
          >
            {/* Ambient glow behind icon */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-500/20 rounded-full blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
            
            <input {...getInputProps()} />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border border-white/10 shadow-xl">
                <UploadCloud className="w-10 h-10 text-blue-400 group-hover:text-blue-300 transition-colors" />
              </div>
              <h2 className="text-3xl font-heading font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">Upload Exam PDF</h2>
              <p className="text-slate-400 text-lg mb-4">Drag and drop your file here</p>
              <p className="text-sm font-medium text-slate-500 bg-white/5 px-4 py-1.5 rounded-full border border-white/5 shadow-inner">Supports multiple choice formats</p>
              
              {status === 'error' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 flex items-center gap-3 text-red-400 bg-red-400/10 px-6 py-4 rounded-xl border border-red-500/20 shadow-lg w-full max-w-md mx-auto">
                  <AlertCircle className="w-6 h-6 shrink-0" />
                  <span className="font-medium text-left">{errorMsg}</span>
                </motion.div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center py-20 relative"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center">
              <Loader2 className="w-16 h-16 animate-spin text-blue-400 mb-8" />
              <h2 className="text-3xl font-heading font-bold mb-4 text-white">Processing Document</h2>
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-full shadow-lg backdrop-blur-md">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                <p className="text-blue-200 font-medium tracking-wide">
                  {status === 'uploading' && 'Uploading PDF securely...'}
                  {status === 'ocr' && 'Extracting text via Computer Vision...'}
                  {status === 'ai' && 'AI is structuring questions...'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
