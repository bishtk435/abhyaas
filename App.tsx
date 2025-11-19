import React, { useState } from 'react';
import { MOCK_EXAM_CONFIG, MOCK_QUESTIONS } from './constants';
import { UserResponse, ExamResult, QuestionStatus } from './types';
import ExamView from './components/ExamView';
import ResultView from './components/ResultView';
import { PlayCircle, BookOpen, BarChart2 } from 'lucide-react';

enum AppState {
  HOME = 'HOME',
  EXAM = 'EXAM',
  RESULT = 'RESULT'
}

const App: React.FC = () => {
  const [currentState, setCurrentState] = useState<AppState>(AppState.HOME);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  const handleStartExam = () => {
    setCurrentState(AppState.EXAM);
  };

  const handleSubmitExam = (responses: UserResponse[]) => {
    // Calculate Result
    let score = 0;
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let totalTimeSpent = 0;

    const questionWiseStats = MOCK_QUESTIONS.map(question => {
      const response = responses.find(r => r.questionId === question.id)!;
      totalTimeSpent += response.timeSpentSeconds;
      
      let isCorrect = false;
      if (response.selectedOptionIndex !== null) {
        attempted++;
        if (response.selectedOptionIndex === question.correctOptionIndex) {
          score += MOCK_EXAM_CONFIG.positiveMark;
          correct++;
          isCorrect = true;
        } else {
          score -= MOCK_EXAM_CONFIG.negativeMark;
          wrong++;
        }
      }

      return {
        question,
        response,
        isCorrect
      };
    });

    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;

    setExamResult({
      score,
      totalQuestions: MOCK_EXAM_CONFIG.totalQuestions,
      attempted,
      correct,
      wrong,
      accuracy,
      totalTimeSpent,
      questionWiseStats
    });

    setCurrentState(AppState.RESULT);
  };

  const handleRetake = () => {
    setCurrentState(AppState.HOME);
    setExamResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {currentState === AppState.HOME && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
                <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
                    <BookOpen className="text-white" size={32} />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">ExamAce</h1>
                <p className="text-gray-500">Master your competitive exams with AI-driven insights.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800 mb-1">{MOCK_EXAM_CONFIG.title}</h2>
                <div className="flex gap-2 text-sm text-gray-500">
                   <span className="bg-gray-100 px-2 py-1 rounded">{MOCK_EXAM_CONFIG.totalQuestions} Questions</span>
                   <span className="bg-gray-100 px-2 py-1 rounded">{MOCK_EXAM_CONFIG.durationMinutes} Mins</span>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-4 text-sm text-gray-600 bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600 flex-shrink-0">
                        <BarChart2 size={20} />
                    </div>
                    <p>Includes detailed performance analysis and AI coaching tips after submission.</p>
                </div>

                <ul className="space-y-2 text-sm text-gray-600 ml-1">
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Correct Answer: +{MOCK_EXAM_CONFIG.positiveMark} marks</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Wrong Answer: -{MOCK_EXAM_CONFIG.negativeMark} marks</li>
                </ul>

                <button 
                  onClick={handleStartExam}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <PlayCircle size={20} /> Start Mock Test
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentState === AppState.EXAM && (
        <ExamView 
          questions={MOCK_QUESTIONS} 
          config={MOCK_EXAM_CONFIG} 
          onSubmit={handleSubmitExam} 
        />
      )}

      {currentState === AppState.RESULT && examResult && (
        <ResultView 
          result={examResult} 
          onRetake={handleRetake} 
        />
      )}
    </div>
  );
};

export default App;