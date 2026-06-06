import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';

export default function ExamViewer({ data }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isFinished, setIsFinished] = useState(false);

  if (!data || data.length === 0) {
    return <div className="text-center text-xl text-slate-400">No questions found in this document.</div>;
  }

  const currentQuestion = data[currentIndex];
  const hasOptions = currentQuestion.options && currentQuestion.options.length > 0;

  const handleOptionSelect = (option) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: option }));
  };

  const handleTextAnswer = (text) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: text }));
  };

  const nextQuestion = () => {
    if (currentIndex < data.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const prevQuestion = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  if (isFinished) {
    let score = 0;
    data.forEach(q => {
      if (answers[q.id] === q.correct_answer) score++;
    });
    
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl w-full relative overflow-hidden"
      >
        <div className="text-center mb-12 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] pointer-events-none" />
          <h2 className="text-4xl md:text-5xl font-heading font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Exam Complete!
          </h2>
          <motion.div 
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="inline-flex items-center justify-center w-40 h-40 rounded-full border-[6px] border-blue-500/30 bg-blue-500/10 mb-6 shadow-[0_0_40px_rgba(59,130,246,0.3)] relative z-10"
          >
            <span className="text-5xl font-heading font-bold text-white">{score}<span className="text-2xl text-blue-300">/{data.length}</span></span>
          </motion.div>
          <p className="text-2xl font-medium text-slate-300">
            You scored <span className="text-white font-bold">{Math.round((score / data.length) * 100)}%</span>
          </p>
        </div>

        <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/10">
          {data.map((q, idx) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct_answer;
            return (
              <div key={q.id} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-xl font-medium mb-4 flex items-start gap-3">
                  <span className="text-slate-400 font-bold">{idx + 1}.</span>
                  {q.question}
                </h3>
                <div className="ml-7 space-y-3">
                  <div className={`p-4 rounded-xl border flex items-start gap-3 ${isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                    {isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0" /> : <XCircle className="w-6 h-6 text-red-400 shrink-0" />}
                    <div>
                      <p className="text-sm text-slate-400 mb-1">Your Answer:</p>
                      <p className={isCorrect ? "text-green-300" : "text-red-300"}>{userAnswer || "No answer provided"}</p>
                    </div>
                  </div>
                  
                  {!isCorrect && q.correct_answer && (
                    <div className="p-4 rounded-xl border border-white/10 bg-white/5 flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0" />
                      <div>
                        <p className="text-sm text-slate-400 mb-1">Correct Answer:</p>
                        <p className="text-blue-300">{q.correct_answer}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 md:p-12 shadow-2xl relative overflow-hidden"
    >
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5">
        <motion.div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / data.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="flex justify-between items-center mb-10 pt-2">
        <span className="text-sm font-heading font-medium text-blue-300 bg-blue-500/10 px-5 py-2 rounded-full border border-blue-500/20 shadow-inner">
          Question {currentIndex + 1} of {data.length}
        </span>
        <span className="text-sm font-medium text-slate-400 bg-white/5 px-4 py-2 rounded-full">
          {Object.keys(answers).length} answered
        </span>
      </div>

      <div className="min-h-[300px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="text-2xl md:text-3xl font-semibold mb-8 leading-tight">
              {currentQuestion.question}
            </h2>

            {hasOptions ? (
              <div className="space-y-4">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = answers[currentQuestion.id] === opt;
                  return (
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      key={idx}
                      onClick={() => handleOptionSelect(opt)}
                      className={`w-full text-left p-6 rounded-2xl border transition-all duration-200 flex items-center justify-between group ${
                        isSelected 
                          ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.15)] text-white' 
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-300 hover:text-white hover:shadow-lg'
                      }`}
                    >
                      <span className="text-lg leading-relaxed">{opt}</span>
                      {isSelected && <CheckCircle2 className="w-6 h-6 text-blue-400 shrink-0 ml-4" />}
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <textarea
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleTextAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-lg min-h-[200px] focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y text-slate-200 placeholder-slate-500"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/10">
        <button
          onClick={prevQuestion}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Previous</span>
        </button>
        
        {currentIndex === data.length - 1 ? (
          <button 
            onClick={() => setIsFinished(true)}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors shadow-lg shadow-blue-500/25"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Finish Exam</span>
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
