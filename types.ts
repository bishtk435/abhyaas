export enum QuestionStatus {
  NOT_VISITED = 'NOT_VISITED',
  NOT_ANSWERED = 'NOT_ANSWERED',
  ANSWERED = 'ANSWERED',
  MARKED_FOR_REVIEW = 'MARKED_FOR_REVIEW',
  ANSWERED_AND_MARKED = 'ANSWERED_AND_MARKED'
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctOptionIndex: number;
  subject: string;
  topic: string;
  idealTimeSeconds: number; // Estimated time to solve
}

export interface ExamConfig {
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  positiveMark: number;
  negativeMark: number;
}

export interface UserResponse {
  questionId: number;
  selectedOptionIndex: number | null;
  status: QuestionStatus;
  timeSpentSeconds: number;
  visitCount: number;
}

export interface ExamResult {
  score: number;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number;
  totalTimeSpent: number;
  questionWiseStats: {
    question: Question;
    response: UserResponse;
    isCorrect: boolean;
  }[];
}