import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Clock, ChevronRight, ChevronLeft, Bookmark, AlertCircle, Grid, Menu, X } from 'lucide-react';
import { Question, UserResponse, QuestionStatus, ExamConfig } from '../types';

interface ExamViewProps {
  questions: Question[];
  config: ExamConfig;
  onSubmit: (responses: UserResponse[]) => void;
}

const ExamView: React.FC<ExamViewProps> = ({ questions, config, onSubmit }) => {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(config.durationMinutes * 60);
  const [responses, setResponses] = useState<UserResponse[]>(
    questions.map(q => ({
      questionId: q.id,
      selectedOptionIndex: null,
      status: QuestionStatus.NOT_VISITED,
      timeSpentSeconds: 0,
      visitCount: 0
    }))
  );
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Ref to track the start time of the current question to calculate duration
  const questionStartTimeRef = useRef<number>(Date.now());

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(); // Auto submit
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track time spent on question change
  const updateTimeSpent = useCallback(() => {
    const now = Date.now();
    const diffInSeconds = (now - questionStartTimeRef.current) / 1000;
    
    setResponses(prev => {
      const newResponses = [...prev];
      newResponses[currentQIndex].timeSpentSeconds += diffInSeconds;
      return newResponses;
    });
    
    questionStartTimeRef.current = now;
  }, [currentQIndex]);

  const handleNavigation = (index: number) => {
    if (index < 0 || index >= questions.length || index === currentQIndex) return;
    
    updateTimeSpent();
    
    setResponses(prev => {
      const newResponses = [...prev];
      // Mark current as not answered if leaving without answer and it was not visited
      if (newResponses[currentQIndex].status === QuestionStatus.NOT_VISITED) {
         newResponses[currentQIndex].status = QuestionStatus.NOT_ANSWERED;
      }
      
      // Update new question status to not answered if it was not visited
      if (newResponses[index].status === QuestionStatus.NOT_VISITED) {
        newResponses[index].status = QuestionStatus.NOT_ANSWERED;
      }
      newResponses[index].visitCount += 1;
      return newResponses;
    });

    setCurrentQIndex(index);
    setIsPaletteOpen(false); // Close palette on mobile on selection
  };

  const handleOptionSelect = (optionIndex: number) => {
    setResponses(prev => {
      const newResponses = [...prev];
      newResponses[currentQIndex].selectedOptionIndex = optionIndex;
      
      if (newResponses[currentQIndex].status === QuestionStatus.MARKED_FOR_REVIEW || 
          newResponses[currentQIndex].status === QuestionStatus.ANSWERED_AND_MARKED) {
          newResponses[currentQIndex].status = QuestionStatus.ANSWERED_AND_MARKED;
      } else {
          newResponses[currentQIndex].status = QuestionStatus.ANSWERED;
      }
      return newResponses;
    });
  };

  const handleClearResponse = () => {
    setResponses(prev => {
      const newResponses = [...prev];
      newResponses[currentQIndex].selectedOptionIndex = null;
      newResponses[currentQIndex].status = QuestionStatus.NOT_ANSWERED;
      return newResponses;
    });
  };

  const handleMarkForReview = () => {
    setResponses(prev => {
      const newResponses = [...prev];
      const current = newResponses[currentQIndex];
      if (current.selectedOptionIndex !== null) {
        current.status = QuestionStatus.ANSWERED_AND_MARKED;
      } else {
        current.status = QuestionStatus.MARKED_FOR_REVIEW;
      }
      return newResponses;
    });
    handleNavigation(currentQIndex + 1 < questions.length ? currentQIndex + 1 : currentQIndex);
  };

  const handleSaveAndNext = () => {
    // If marked for review, unmark it if an option is selected (business logic varies, simplifying here)
    // Standard logic: Save implies confirming answer.
    if (responses[currentQIndex].selectedOptionIndex !== null) {
         setResponses(prev => {
            const newResponses = [...prev];
            newResponses[currentQIndex].status = QuestionStatus.ANSWERED;
            return newResponses;
         });
    }
    handleNavigation(currentQIndex + 1);
  };

  const handleSubmit = () => {
    updateTimeSpent(); // Capture time for final question
    onSubmit(responses);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: QuestionStatus, isCurrent: boolean) => {
    if (isCurrent) return "ring-2 ring-blue-600 ring-offset-2";
    switch (status) {
      case QuestionStatus.ANSWERED: return "bg-green-500 text-white border-green-600";
      case QuestionStatus.ANSWERED_AND_MARKED: return "bg-purple-500 text-white border-purple-600 relative after:content-['✓'] after:absolute after:top-0 after:right-1 after:text-xs";
      case QuestionStatus.MARKED_FOR_REVIEW: return "bg-purple-500 text-white border-purple-600";
      case QuestionStatus.NOT_ANSWERED: return "bg-red-500 text-white border-red-600";
      case QuestionStatus.NOT_VISITED: return "bg-gray-200 text-gray-700 border-gray-300";
      default: return "bg-gray-200";
    }
  };

  const currentQuestion = questions[currentQIndex];
  const currentResponse = responses[currentQIndex];

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm z-20 sticky top-0 h-16 flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <h1 className="font-bold text-lg text-gray-800 truncate max-w-[200px] sm:max-w-md">{config.title}</h1>
        </div>
        <div className="flex items-center gap-4">
           <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-mono font-semibold text-sm ${timeLeft < 60 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-blue-50 text-blue-700'}`}>
            <Clock size={16} />
            {formatTime(timeLeft)}
          </div>
          <button 
            onClick={() => setIsPaletteOpen(true)}
            className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-md"
          >
            <Grid size={20} />
          </button>
          <button 
            onClick={handleSubmit}
            className="hidden lg:block px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors"
          >
            Submit Test
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Question Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 pb-24">
          <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-100 bg-gray-50 px-6 py-4 flex justify-between items-center">
               <span className="text-sm font-semibold text-gray-500">Question {currentQIndex + 1} of {questions.length}</span>
               <div className="flex items-center gap-2">
                 <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded">{currentQuestion.subject}</span>
                 <span className="text-xs font-medium text-gray-400">+{config.positiveMark} / -{config.negativeMark}</span>
               </div>
            </div>
            
            <div className="p-6 lg:p-8">
              <h2 className="text-lg lg:text-xl font-medium text-gray-900 leading-relaxed mb-6">
                {currentQuestion.text}
              </h2>
              
              <div className="space-y-3">
                {currentQuestion.options.map((option, idx) => (
                  <label 
                    key={idx}
                    className={`flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all
                      ${currentResponse.selectedOptionIndex === idx 
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                        : 'border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                      }`}
                  >
                    <div className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0
                       ${currentResponse.selectedOptionIndex === idx ? 'border-blue-600' : 'border-gray-400'}`}>
                      {currentResponse.selectedOptionIndex === idx && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                    </div>
                    <input 
                      type="radio" 
                      name="options" 
                      className="hidden"
                      checked={currentResponse.selectedOptionIndex === idx}
                      onChange={() => handleOptionSelect(idx)}
                    />
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* Sidebar / Palette (Responsive) */}
        <aside className={`
          fixed inset-y-0 right-0 w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-30 lg:relative lg:transform-none lg:w-80 lg:shadow-none lg:border-l border-gray-200 flex flex-col
          ${isPaletteOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Question Palette</h3>
            <button onClick={() => setIsPaletteOpen(false)} className="lg:hidden text-gray-500">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-4 gap-3">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => handleNavigation(idx)}
                  className={`h-10 w-10 rounded-md flex items-center justify-center font-medium text-sm border transition-all
                    ${getStatusColor(responses[idx].status, idx === currentQIndex)}
                  `}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            
            <div className="mt-8 space-y-3">
               <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Legend</div>
               <div className="flex items-center gap-2 text-sm text-gray-600"><div className="w-4 h-4 bg-green-500 rounded"></div> Answered</div>
               <div className="flex items-center gap-2 text-sm text-gray-600"><div className="w-4 h-4 bg-red-500 rounded"></div> Not Answered</div>
               <div className="flex items-center gap-2 text-sm text-gray-600"><div className="w-4 h-4 bg-purple-500 rounded"></div> Marked for Review</div>
               <div className="flex items-center gap-2 text-sm text-gray-600"><div className="w-4 h-4 bg-gray-200 rounded border border-gray-300"></div> Not Visited</div>
            </div>
          </div>
          
          <div className="p-4 border-t border-gray-200 lg:hidden">
             <button 
                onClick={handleSubmit}
                className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold shadow-lg active:bg-green-700"
              >
                Submit Test
              </button>
          </div>
        </aside>
      </div>

      {/* Footer Sticky Controls */}
      <footer className="bg-white border-t border-gray-200 p-3 lg:px-8 fixed bottom-0 w-full lg:w-[calc(100%-20rem)] z-10">
        <div className="max-w-3xl mx-auto flex justify-between items-center gap-2">
          <div className="flex gap-2">
             <button 
              onClick={handleMarkForReview}
              className="px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
            >
              Review Later
            </button>
             <button 
              onClick={handleClearResponse}
              className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          </div>
          
          <div className="flex gap-3">
             <button 
              onClick={() => handleNavigation(currentQIndex - 1)}
              disabled={currentQIndex === 0}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button 
              onClick={handleSaveAndNext}
              className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm active:transform active:scale-95 transition-all flex items-center gap-1"
            >
              Save & Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ExamView;