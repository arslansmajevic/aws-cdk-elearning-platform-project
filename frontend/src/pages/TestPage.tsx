import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExerciseType, Exercise, TestSession } from '../types';
import Sidebar from '../components/sidebar';
import MathQuillInput from '../components/MathQuillInput';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faArrowRight, faCheckCircle, faTimesCircle } from '@fortawesome/free-solid-svg-icons';

const TestPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  
  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Timer
  useEffect(() => {
    if (!testSession) return;
    
    const timer = setInterval(() => {
      const start = new Date(testSession.startTime).getTime();
      const now = new Date().getTime();
      setElapsedTime(Math.floor((now - start) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [testSession]);

  // Fetch exercises on mount
  useEffect(() => {
    fetchExercises();
  }, [type]);

  const fetchExercises = async () => {
    setIsLoading(true);
    
    // TODO: Call backend to fetch 10 exercises
    setTimeout(() => {
      const mockExercises: Exercise[] = Array.from({ length: 10 }, (_, i) => ({
        id: `ex-${i + 1}`,
        userId: 'user123',
        type: type as ExerciseType,
        question: generateMockQuestion(type as ExerciseType, i),
        isSolved: false,
        createdAt: new Date().toISOString(),
      }));

      const session: TestSession = {
        exerciseType: type as ExerciseType,
        exercises: mockExercises,
        currentIndex: 0,
        answers: [],
        results: [],
        startTime: new Date().toISOString(),
      };

      setTestSession(session);
      setIsLoading(false);
    }, 1000);
  };

  const generateMockQuestion = (exerciseType: ExerciseType, index: number): string => {
    const seed = index + 1;
    switch (exerciseType) {
      case ExerciseType.ADDITION:
        return `${seed * 5 + 10} + ${seed * 3 + 7}`;
      case ExerciseType.MULTIPLICATION:
        return `${seed + 2} × ${seed + 3}`;
      case ExerciseType.DERIVATIVES:
        return `f(x) = ${seed}x² + ${seed * 2}x + ${seed}`;
      default:
        return '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentAnswer.trim() || !testSession) return;

    setIsSubmitting(true);

    // TODO: Call backend API to validate answer
    const currentExercise = testSession.exercises[testSession.currentIndex];
    const mockCorrectAnswer = getMockAnswer(currentExercise);
    const correct = currentAnswer.trim() === mockCorrectAnswer;

    setIsCorrect(correct);
    setShowFeedback(true);

    // Update session
    const updatedAnswers = [...testSession.answers, currentAnswer];
    const updatedResults = [...testSession.results, correct];

    setTestSession({
      ...testSession,
      answers: updatedAnswers,
      results: updatedResults,
    });

    setIsSubmitting(false);

    // Auto-advance after 1.5 seconds
    setTimeout(() => {
      handleNext(updatedAnswers, updatedResults);
    }, 1500);
  };

  const getMockAnswer = (exercise: Exercise): string => {
    // TODO: Replace with actual backend 
    const q = exercise.question;
    if (exercise.type === ExerciseType.ADDITION) {
      const parts = q.split('+').map(p => parseInt(p.trim()));
      return String(parts[0] + parts[1]);
    } else if (exercise.type === ExerciseType.MULTIPLICATION) {
      const parts = q.split('×').map(p => parseInt(p.trim()));
      return String(parts[0] * parts[1]);
    } else {
      // Derivatives - simplified mock
      return '6x + 2';
    }
  };

  const handleNext = (answers: string[], results: boolean[]) => {
    if (!testSession) return;

    const nextIndex = testSession.currentIndex + 1;

    // Check if test is complete
    if (nextIndex >= testSession.exercises.length) {
      // Navigate to results page
      const score = results.filter(r => r).length;
      navigate(`/test-results/${type}`, {
        state: {
          score,
          totalQuestions: testSession.exercises.length,
          answers,
          results,
          exercises: testSession.exercises,
          duration: elapsedTime,
          exerciseType: type,
        },
      });
      return;
    }

    setCurrentAnswer('');
    setShowFeedback(false);
    setIsCorrect(false);
    
    setTimeout(() => {
      setTestSession({
        ...testSession,
        currentIndex: nextIndex,
      });
    }, 50);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getGradient = () => {
    switch (type) {
      case 'addition':
        return 'from-cyan-400 via-blue-400 to-purple-500';
      case 'multiplication':
        return 'from-purple-400 via-pink-400 to-blue-500';
      case 'derivatives':
        return 'from-pink-400 via-red-400 to-orange-400';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  if (isLoading || !testSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <p className="text-2xl text-gray-500">Loading test...</p>
        </div>
      </div>
    );
  }

  const currentExercise = testSession.exercises[testSession.currentIndex];
  const progress = ((testSession.currentIndex + 1) / testSession.exercises.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      <Sidebar />

      <div className="ml-[300px] flex-1 p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl">

          {/* Timer + Progress */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-2 bg-white rounded-xl px-4 py-2 shadow">
              <FontAwesomeIcon icon={faClock} className="text-gray-600" />
              <span className="font-mono text-xl font-bold text-gray-800">{formatTime(elapsedTime)}</span>
            </div>

            <div className="text-xl font-bold text-gray-700">
              Question {testSession.currentIndex + 1} of {testSession.exercises.length}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
            <div
              className={`bg-gradient-to-r ${getGradient()} h-3 rounded-full transition-all duration-500`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Exercise */}
          <div className={`bg-gradient-to-br ${getGradient()} rounded-3xl p-12 shadow-2xl text-white mb-6`}>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-6">
              <p className="text-sm text-white/80 mb-2">Solve:</p>
              <p className="text-5xl font-bold text-center font-mono">
                {currentExercise.question}
              </p>
              {type === 'derivatives' && (
                <p className="text-sm text-white/80 mt-4 text-center">Find f'(x)</p>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label className="block text-white/90 mb-3 text-lg font-semibold">Your Answer:</label>
                
                {type === 'derivatives' ? (
                  // MathQuill input for derivatives
                  <div className="relative">
                    <MathQuillInput
                      key={testSession.currentIndex} 
                      value={currentAnswer}
                      onChange={setCurrentAnswer}
                      placeholder="e.g., 6x + 2"
                      disabled={showFeedback}
                      autoFocus={true}
                    />
                  </div>
                ) : (
                  // Regular number input for addition/multiplication
                  <input
                    type="number"
                    value={currentAnswer}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || /^-?\d+$/.test(value)) {
                        setCurrentAnswer(value);
                      }
                    }}
                    placeholder="Enter your answer"
                    className="w-full px-6 py-4 rounded-xl text-gray-800 text-2xl text-center focus:outline-none focus:ring-4 focus:ring-white/50 font-mono"
                    autoFocus
                    disabled={showFeedback}
                  />
                )}
              </div>

              {!showFeedback && (
                <button
                  type="submit"
                  disabled={isSubmitting || !currentAnswer.trim()}
                  className="w-full bg-white text-gray-800 font-bold py-4 rounded-xl hover:bg-white/90 transition-all shadow-lg text-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Checking...' : 'Submit Answer'}
                </button>
              )}
            </form>
          </div>

          {showFeedback && (
            <div className={`${isCorrect ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'} border-2 rounded-2xl p-6 text-center animate-fade-in`}>
              <p className={`text-3xl font-bold ${isCorrect ? 'text-green-700' : 'text-red-700'} flex items-center justify-center space-x-3`}>
                <FontAwesomeIcon icon={isCorrect ? faCheckCircle : faTimesCircle} />
                <span>{isCorrect ? 'Correct!' : 'Incorrect'}</span>
              </p>
              <p className="text-gray-600 mt-2">Moving to next question...</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default TestPage;