export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

export interface Quiz {
  id: string;
  user_id: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_count: number;
  created_at: string;
}

export interface Question {
  id: string;
  quiz_id: string;
  question_text: string;
  question_type: 'mcq' | 'true_false';
  options: string[];
  correct_answer: string;
  explanation: string;
  order_index: number;
}

export interface Result {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  time_taken: number;
  answers: AnswerRecord[];
  completed_at: string;
  quizzes?: Quiz;
}

export interface AnswerRecord {
  question_id: string;
  question_text: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  subject: string;
  topic: string;
  goal_type: 'daily' | 'weekly';
  goal_hours: number;
  completed_hours: number;
  target_date?: string;
  status: 'active' | 'completed' | 'paused';
  ai_suggestions: AISuggestion[];
  created_at: string;
  updated_at: string;
}

export interface AISuggestion {
  subject: string;
  topic: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  estimated_hours: number;
}

export interface UserStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date?: string;
  total_study_days: number;
  updated_at: string;
}

export interface DashboardStats {
  quizzesTaken: number;
  averageScore: number;
  studyHours: number;
  currentStreak: number;
}
