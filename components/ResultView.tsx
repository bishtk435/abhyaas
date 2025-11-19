import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Clock, CheckCircle, XCircle, AlertTriangle, Brain, ArrowRight, RefreshCw } from 'lucide-react';
import { ExamResult, QuestionStatus } from '../types';
import { analyzePerformance } from '../services/geminiService';
import ReactMarkdown from 'react-markdown'; // Would need to install this, but for this prompt I will handle basic text rendering or assume availability. 
// To stick to standard libs, I'll just render text directly with line breaks.

interface ResultViewProps {
  result: ExamResult;
  onRetake: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, onRetake }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  useEffect(() => {
    const fetchAnalysis = async () => {
      setIsLoadingAi(true);
      const analysis = await analyzePerformance(result);
      setAiAnalysis(analysis);
      setIsLoadingAi(false);
    };
    fetchAnalysis();
  }, [result]);

  const timeData = result.questionWiseStats.map((stat, index) => ({
    name: `Q${index + 1}`,
    userTime: Math.round(stat.response.timeSpentSeconds),
    idealTime: stat.question.idealTimeSeconds,
    status: stat.isCorrect ? 'Correct' : (stat.response.status === QuestionStatus.NOT_ANSWERED || stat.response.status === QuestionStatus.NOT_VISITED) ? 'Skipped' : 'Wrong'
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Performance Summary</h1>
                <p className="text-gray-500">Mock Test Analysis</p>
            </div>
            <button 
                onClick={onRetake}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700 shadow-sm transition-all"
            >
                <RefreshCw size={16} /> Retake Test
            </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-blue-100 rounded-lg text-blue-600"><Brain size={20} /></div>
               <span className="text-sm font-medium text-gray-500">Total Score</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{result.score} <span className="text-base font-normal text-gray-400">/ {result.totalQuestions * 4}</span></div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-green-100 rounded-lg text-green-600"><CheckCircle size={20} /></div>
               <span className="text-sm font-medium text-gray-500">Accuracy</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{result.accuracy.toFixed(1)}%</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-purple-100 rounded-lg text-purple-600"><Clock size={20} /></div>
               <span className="text-sm font-medium text-gray-500">Avg. Time/Q</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{(result.totalTimeSpent / (result.attempted || 1)).toFixed(1)}s</div>
          </div>

           <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-red-100 rounded-lg text-red-600"><AlertTriangle size={20} /></div>
               <span className="text-sm font-medium text-gray-500">Wrong Answers</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{result.wrong}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Time Analysis Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Time Management Analysis</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{fill: '#6b7280'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fill: '#6b7280'}} axisLine={false} tickLine={false} label={{ value: 'Seconds', angle: -90, position: 'insideLeft' }} />
                  <Tooltip 
                    cursor={{fill: '#f9fafb'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Bar dataKey="userTime" name="Your Time" radius={[4, 4, 0, 0]} maxBarSize={40}>
                    {timeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.status === 'Correct' ? '#22c55e' : entry.status === 'Wrong' ? '#ef4444' : '#e5e7eb'} />
                    ))}
                  </Bar>
                  <Bar dataKey="idealTime" name="Ideal Time" fill="#9ca3af" radius={[4, 4, 0, 0]} maxBarSize={40} opacity={0.3} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4 text-sm text-gray-600">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> Correct</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-sm"></div> Wrong</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-200 rounded-sm"></div> Skipped</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-400 opacity-30 rounded-sm"></div> Ideal Time</div>
            </div>
          </div>

          {/* AI Analysis Card */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-xl text-white shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="text-yellow-300" />
              <h3 className="text-lg font-semibold">AI Performance Coach</h3>
            </div>
            <div className="min-h-[200px] bg-white/10 rounded-lg p-4 backdrop-blur-sm border border-white/10 text-sm leading-relaxed">
              {isLoadingAi ? (
                <div className="flex items-center justify-center h-full gap-2 opacity-70">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Analyzing your thinking patterns...
                </div>
              ) : (
                 <div className="whitespace-pre-line">{aiAnalysis}</div>
              )}
            </div>
            <div className="mt-4 text-xs text-indigo-200 opacity-70">
               Powered by Gemini 2.5 Flash
            </div>
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
           <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
             <h3 className="font-semibold text-gray-800">Detailed Solutions</h3>
           </div>
           <div className="divide-y divide-gray-100">
             {result.questionWiseStats.map((stat, idx) => (
               <div key={idx} className="p-6 hover:bg-gray-50 transition-colors">
                 <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Question {idx + 1}</span>
                    {stat.isCorrect ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            <CheckCircle size={12} /> Correct (+4)
                        </span>
                    ) : stat.response.status === QuestionStatus.NOT_ANSWERED || stat.response.status === QuestionStatus.NOT_VISITED ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                             Unattempted (0)
                        </span>
                    ) : (
                         <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                            <XCircle size={12} /> Wrong (-1)
                        </span>
                    )}
                 </div>
                 <p className="text-gray-800 font-medium mb-4">{stat.question.text}</p>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                        <p className="text-gray-500 text-xs">Your Answer</p>
                        <div className={`p-3 rounded border ${
                            stat.isCorrect ? 'bg-green-50 border-green-200 text-green-800' : 
                            stat.response.selectedOptionIndex !== null ? 'bg-red-50 border-red-200 text-red-800' : 'bg-gray-50 border-gray-200 text-gray-500'
                        }`}>
                            {stat.response.selectedOptionIndex !== null ? stat.question.options[stat.response.selectedOptionIndex] : 'Not Attempted'}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <p className="text-gray-500 text-xs">Correct Answer</p>
                        <div className="p-3 rounded border bg-green-50 border-green-200 text-green-800 font-medium">
                            {stat.question.options[stat.question.correctOptionIndex]}
                        </div>
                    </div>
                 </div>
                 
                 <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
                    <span>Time Taken: <span className={`${stat.response.timeSpentSeconds > stat.question.idealTimeSeconds ? 'text-red-500 font-bold' : 'text-gray-700'}`}>{Math.round(stat.response.timeSpentSeconds)}s</span></span>
                    <span>Ideal Time: {stat.question.idealTimeSeconds}s</span>
                 </div>
               </div>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
};

export default ResultView;