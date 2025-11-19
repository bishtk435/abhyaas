import { ExamConfig, Question } from './types';

export const MOCK_EXAM_CONFIG: ExamConfig = {
  title: "All India Mock Test - General Aptitude (Prelims)",
  durationMinutes: 10, // Short for demo purposes
  totalQuestions: 5,
  positiveMark: 4,
  negativeMark: 1
};

export const MOCK_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "If the selling price of 10 articles is equal to the cost price of 11 articles, then the gain percent is:",
    options: ["10%", "11%", "15%", "25%"],
    correctOptionIndex: 0,
    subject: "Quantitative Aptitude",
    topic: "Profit and Loss",
    idealTimeSeconds: 45
  },
  {
    id: 2,
    text: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?",
    options: ["(1/3)", "(1/8)", "(2/8)", "(1/16)"],
    correctOptionIndex: 1,
    subject: "Logical Reasoning",
    topic: "Number Series",
    idealTimeSeconds: 30
  },
  {
    id: 3,
    text: "Which of the following is the largest river in India?",
    options: ["Godavari", "Indus", "Ganga", "Brahmaputra"],
    correctOptionIndex: 2,
    subject: "General Knowledge",
    topic: "Geography",
    idealTimeSeconds: 15
  },
  {
    id: 4,
    text: "In a certain code language, 'COMPUTER' is written as 'RFUVQNPC'. How will 'MEDICINE' be written in that code?",
    options: ["MFEDJJOE", "EOJDEJFM", "MFEJDJOE", "EOJDJEFM"],
    correctOptionIndex: 3,
    subject: "Logical Reasoning",
    topic: "Coding-Decoding",
    idealTimeSeconds: 60
  },
  {
    id: 5,
    text: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
    options: ["120 metres", "180 metres", "324 metres", "150 metres"],
    correctOptionIndex: 3,
    subject: "Quantitative Aptitude",
    topic: "Time, Speed and Distance",
    idealTimeSeconds: 50
  }
];