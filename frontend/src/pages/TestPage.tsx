import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { ExerciseType } from '../types';
import Sidebar from '../components/sidebar';
import MathQuillInput from '../components/MathQuillInput';
import { fetchExercises, submitSolution, getUserEmail, fetchProfile, Exercise } from '../services/api';

const TestPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const quizIdFromUrl = searchParams.get('quizId');
  
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingResults, setIsProcessingResults] = useState(false);
  const [quizId, setQuizId] = useState<string>('');
  const [questionOffset, setQuestionOffset] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(10);

  useEffect(() => {
    loadExercises();
  }, [type]);

  const loadExercises = async () => {
    try {
      setIsLoading(true);
      const email = getUserEmail() || '';
      
      const response = await fetchExercises(email);
      
      const normalizedType = type === 'derivatives' ? 'derivative' : type;
      
      let quizExercises: Exercise[] = [];
      let offset = 0;
      let total = 10;
      
      if (quizIdFromUrl) {
        // Continuing existing quiz - same as before
        
        const profileData = await fetchProfile(email);
        const currentQuiz = profileData.find(q => q.quizId === quizIdFromUrl);
        
        if (!currentQuiz) {
          alert('Quiz not found');
          navigate('/dashboard');
          return;
        }
        
        offset = currentQuiz.lastAnsweredQuestion;
        total = currentQuiz.exerciseIds.length;
        
        console.log('=== CONTINUING QUIZ ===');
        console.log('Quiz ID:', quizIdFromUrl);
        console.log('Last Answered Question:', offset);
        console.log('Total Questions:', total);
        console.log('Exercise IDs in Quiz:', currentQuiz.exerciseIds);
        
        const allQuizExercises = response.exercises.filter(
          ex => ex.quizId === `QUIZ#${quizIdFromUrl}` && ex.type === normalizedType
        );
        
        console.log('All Quiz Exercises Found:', allQuizExercises.length);
        
        allQuizExercises.sort((a, b) => 
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        
        const exerciseMap = new Map(
          allQuizExercises.map(ex => [ex.exerciseId.replace('EXERCISE#', ''), ex])
        );
        
        console.log('Exercise Map Keys:', Array.from(exerciseMap.keys()));
        
        const remainingExerciseIds = currentQuiz.exerciseIds.slice(offset);
        
        console.log('Remaining Exercise IDs (from offset):', remainingExerciseIds);
        console.log('Should load:', remainingExerciseIds.length, 'exercises');
        
        quizExercises = remainingExerciseIds
          .map(id => {
            const exercise = exerciseMap.get(id);
            if (!exercise) {
              console.warn('Exercise not found for ID:', id);
            }
            return exercise;
          })
          .filter((ex): ex is Exercise => ex !== undefined);
        
        console.log('Loaded Exercises:', quizExercises.length);
        console.log('Exercise Details:', quizExercises.map((ex, i) => ({
          index: i,
          id: ex.exerciseId,
          problem: ex.problem,
          solved: ex.solved
        })));
        
        setQuizId(quizIdFromUrl);
        setQuestionOffset(offset);
        setTotalQuestions(total);
        
      } else {
        // Starting new quiz - UPDATED LOGIC
        console.log('=== STARTING NEW QUIZ ===');
        
        // Get profile to check which quizzes are finished
        const profileData = await fetchProfile(email);
        const finishedQuizIds = new Set(
          profileData
            .filter(q => q.finished || q.lastAnsweredQuestion === q.exerciseIds.length)
            .map(q => q.quizId)
        );
        
        console.log('Finished Quiz IDs:', Array.from(finishedQuizIds));
        
        // Group exercises by quiz, excluding finished quizzes and solved exercises
        const exercisesByQuiz = response.exercises
          .filter(ex => {
            const isRightType = ex.type === normalizedType;
            const isNotSolved = !ex.solved;
            const isNotFinished = !finishedQuizIds.has(ex.quizId.replace('QUIZ#', ''));
            
            return isRightType && isNotSolved && isNotFinished;
          })
          .reduce((acc, ex) => {
            const qid = ex.quizId;
            if (!acc[qid]) acc[qid] = [];
            acc[qid].push(ex);
            return acc;
          }, {} as Record<string, Exercise[]>);
        
        console.log('Available Quizzes (not finished):', Object.keys(exercisesByQuiz));
        
        const firstQuizId = Object.keys(exercisesByQuiz)[0];
        if (firstQuizId) {
          quizExercises = exercisesByQuiz[firstQuizId];
          setQuizId(firstQuizId.replace('QUIZ#', ''));
          total = quizExercises.length;
          
          // Sort by creation time
          quizExercises.sort((a, b) => 
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
          
          console.log('New Quiz ID:', firstQuizId);
          console.log('Total Exercises:', total);
        }
        
        setQuestionOffset(0);
        setTotalQuestions(total);
      }
      
      if (quizExercises.length === 0) {
        alert('No exercises available. Please try again.');
        navigate('/dashboard');
        return;
      }
      
      setExercises(quizExercises);
      setCurrentIndex(0);
      
    } catch (error) {
      console.error('Error loading exercises:', error);
      alert('Failed to load exercises. Please try again.');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const waitForResults = async (quizId: string, userId: string) => {
    console.log('Waiting for results to be processed...');
    
    const maxAttempts = 20;
    const delayMs = 1000;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const profileData = await fetchProfile(userId);
        const currentQuiz = profileData.find(q => q.quizId === quizId);
        
        if (currentQuiz) {
          if (currentQuiz.lastAnsweredQuestion === totalQuestions) {
            console.log('All results processed!');
            return;
          }
        }
        
        console.log(`Attempt ${attempt + 1}/${maxAttempts}: Still processing...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        
      } catch (error) {
        console.error('Error checking results:', error);
      }
    }
    
    console.log('Timeout waiting for results, showing anyway...');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentAnswer.trim()) return;

    setIsSubmitting(true);

    try {
      const currentExercise = exercises[currentIndex];
      const email = getUserEmail() || '';
      
      const normalizedType = type === 'derivatives' ? 'derivative' : type;
      
      await submitSolution(
        email,
        currentExercise.exerciseId,
        currentAnswer.trim(),
        normalizedType || ''
      );
      
      console.log('Solution submitted successfully');
      
      const nextIndex = currentIndex + 1;

      if (nextIndex >= exercises.length) {
        setIsProcessingResults(true);
        await waitForResults(quizId, email);
        navigate(`/results/${quizId}`);
        return;
      }

      setCurrentAnswer('');
      setCurrentIndex(nextIndex);
      setIsSubmitting(false);
      
    } catch (error) {
      console.error('Error submitting solution:', error);
      alert('Failed to submit answer. Please try again.');
      setIsSubmitting(false);
    }
  };

  const getGradient = () => {
    switch (type) {
      case 'addition':
        return 'from-cyan-400 via-blue-400 to-purple-500';
      case 'multiplication':
        return 'from-purple-400 via-pink-400 to-blue-500';
      case 'derivative':
      case 'derivatives':
        return 'from-pink-400 via-red-400 to-orange-400';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  // Loading quiz
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto mb-4"></div>
            <p className="text-2xl text-gray-700 font-semibold">Loading Quiz...</p>
          </div>
        </div>
      </div>
    );
  }

  // Processing results
  if (isProcessingResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-pink-500 mx-auto mb-6"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`w-12 h-12 bg-gradient-to-r ${getGradient()} rounded-full opacity-75 animate-pulse`}></div>
              </div>
            </div>
            <p className="text-3xl text-gray-800 font-bold mb-2">Processing Your Results...</p>
            <p className="text-gray-600 mb-4">Evaluating your answers</p>
            <div className="flex justify-center space-x-2">
              <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // No exercises
  if (exercises.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-2xl text-gray-500 mb-4">No exercises available</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-xl hover:opacity-90 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentExercise = exercises[currentIndex];
  const absoluteQuestionNumber = questionOffset + currentIndex + 1;
  const progress = ((absoluteQuestionNumber) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      <Sidebar />

      <div className="ml-[300px] flex-1 p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl">

          {/* Progress Header */}
          <div className="flex justify-center items-center mb-6">
            <div className="text-xl font-bold text-gray-700">
              Question {absoluteQuestionNumber} of {totalQuestions}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
            <div
              className={`bg-gradient-to-r ${getGradient()} h-3 rounded-full transition-all duration-500`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          {/* Exercise Card */}
          <div className={`bg-gradient-to-br ${getGradient()} rounded-3xl p-12 shadow-2xl text-white`}>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-6">
              <p className="text-sm text-white/80 mb-2">Solve:</p>
              <p className="text-5xl font-bold text-center font-mono">
                {currentExercise.problem}
              </p>
              {(type === 'derivative' || type === 'derivatives') && (
                <p className="text-sm text-white/80 mt-4 text-center">Find f'(x)</p>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label className="block text-white/90 mb-3 text-lg font-semibold">Your Answer:</label>
                
                {(type === 'derivative' || type === 'derivatives') ? (
                  <div className="relative">
                    <MathQuillInput
                      key={currentIndex} 
                      value={currentAnswer}
                      onChange={setCurrentAnswer}
                      placeholder="e.g., 6x + 2"
                      disabled={isSubmitting}
                      autoFocus={true}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    value={currentAnswer}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || value === '-' || /^-?\d+$/.test(value)) {
                        setCurrentAnswer(value);
                      }
                    }}
                    placeholder="Enter your answer"
                    className="w-full px-6 py-4 rounded-xl text-gray-800 text-2xl text-center focus:outline-none focus:ring-4 focus:ring-white/50 font-mono"
                    autoFocus
                    disabled={isSubmitting}
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !currentAnswer.trim()}
                className="w-full bg-white text-gray-800 font-bold py-4 rounded-xl hover:bg-white/90 transition-all shadow-lg text-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Answer'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TestPage;