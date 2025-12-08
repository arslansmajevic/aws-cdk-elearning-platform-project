// Enum for exercise types
export enum ExerciseType {
  ADDITION = 'addition',
  MULTIPLICATION = 'multiplication',
  DERIVATIVES = 'derivatives'
}

// User interface
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
}

// Exercise interface
export interface Exercise {
  id: string;
  userId: string;
  type: ExerciseType;
  question: string;
  solution?: string; // only stored after completion
  userAnswer?: string;
  isCorrect?: boolean;
  isSolved: boolean;
  createdAt: string;
  solvedAt?: string;
}

// Statistics for each exercise type
export interface ExerciseStatistics {
  type: ExerciseType;
  correct: number;
  incorrect: number;
  ratio: number; // correct / (correct + incorrect)
  grade: number; // 1-5 based on ratio
}

  // 0verall user stats
  export interface UserStatistics {
  exerciseStats: ExerciseStatistics[];
  totalExercisesTaken: number;
  totalPoints: number;
}

  // Registration form
  export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  profilePicture?: File;
}

  // Login form
  export interface LoginFormData {
  email: string;
  password: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Auth context user state
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Test attempt - represents one complete test session
export interface TestAttempt {
  id: string;
  userId: string;
  exerciseType: ExerciseType;
  exercises: Exercise[];
  answers: string[];
  results: boolean[]; 
  score: number; 
  totalQuestions: number; // Should be 10
  grade: number; 
  startTime: string;
  endTime?: string;
  duration?: number; // n secs
  completed: boolean;
}

// Test session - for tracking current test progress
export interface TestSession {
  exerciseType: ExerciseType;
  exercises: Exercise[];
  currentIndex: number;
  answers: string[];
  results: boolean[];
  startTime: string;
}