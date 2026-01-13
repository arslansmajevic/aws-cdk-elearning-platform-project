import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrophy, faCheckCircle, faTimesCircle, faHome, faRedo, faStar, faBook } from '@fortawesome/free-solid-svg-icons';
import { faThumbsUp } from '@fortawesome/free-regular-svg-icons';
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';
import { fetchExercises, fetchExerciseDetails, fetchProfile, getUserEmail, Quiz, ExerciseDetails } from '../services/api';

const TestResultsPage: React.FC = () => {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [exerciseDetails, setExerciseDetails] = useState<ExerciseDetails[]>([]);

  useEffect(() => {
    loadResults();
  }, [quizId]);

  const loadResults = async () => {
    try {
      setLoading(true);
      const email = getUserEmail() || '';
      
      // Fetch quiz info from profile
      const profileData = await fetchProfile(email);
      const currentQuiz = profileData.find(q => q.quizId === quizId);
      
      if (!currentQuiz) {
        alert('Quiz not found');
        navigate('/dashboard');
        return;
      }
      
      setQuiz(currentQuiz);
      
      // Fetch all exercises for this quiz
      const exercisesData = await fetchExercises(email);
      const quizExercises = exercisesData.exercises.filter(
        ex => ex.quizId === `QUIZ#${quizId}`
      );
      
      // Sort by creation time
      quizExercises.sort((a, b) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      
      // Fetch detailed info for each exercise
      const detailsPromises = quizExercises.map(ex => 
        fetchExerciseDetails(email, ex.exerciseId)
      );
      
      const details = await Promise.all(detailsPromises);
      setExerciseDetails(details);
      
    } catch (error) {
      console.error('Error loading results:', error);
      alert('Failed to load results');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto mb-4"></div>
            <p className="text-2xl text-gray-700 font-semibold">Loading results...</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate score from actual results
  const correctAnswers = exerciseDetails.filter(ex => 
    ex.solutionAttempts && ex.solutionAttempts.length > 0 && ex.solutionAttempts[0].correct
  ).length;
  
  const totalQuestions = exerciseDetails.length;
  const points = correctAnswers * 10; 
  const percentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  const calculateGrade = (score: number, total: number): number => {
    if (total === 0) return 5;
    const ratio = score / total;
    if (ratio > 0.87) return 1;
    if (ratio >= 0.74) return 2;
    if (ratio >= 0.59) return 3;
    if (ratio >= 0.49) return 4;
    return 5;
  };

  const grade = calculateGrade(correctAnswers, totalQuestions);

  const getGradient = () => {
    switch (quiz.exerciseType) {
      case 'addition':
        return 'from-cyan-400 via-blue-400 to-purple-500';
      case 'multiplication':
        return 'from-purple-400 via-pink-400 to-blue-500';
      case 'derivative':
        return 'from-pink-400 via-red-400 to-orange-400';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  const getGradeMessage = (grade: number): React.ReactElement => {
    if (grade === 1) return <span>Outstanding! <FontAwesomeIcon icon={faStar} /></span>;
    if (grade === 2) return <span>Great Job! <FontAwesomeIcon icon={faTrophy} /></span>;
    if (grade === 3) return <span>Good Work! <FontAwesomeIcon icon={faThumbsUp} /></span>;
    if (grade === 4) return <span>Keep Practicing! <FontAwesomeIcon icon={faRedo} /></span>;
    return <span>Need More Practice <FontAwesomeIcon icon={faBook} /></span>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      <Sidebar />

      <div className="ml-[300px] flex-1 p-8">
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Test Complete!</h1>
            <p className="text-gray-600 capitalize">{quiz.exerciseType} Test Results</p>
          </div>

          {/* Results Summary Card */}
          <div className={`bg-gradient-to-br ${getGradient()} rounded-3xl p-12 shadow-2xl text-white mb-8`}>
            <div className="text-center mb-8">
              <div className="text-7xl font-bold mb-2">{correctAnswers}/{totalQuestions}</div>
              <div className="text-2xl text-white/90">Correct Answers</div>
            </div>

            <div className="grid grid-cols-3 gap-6 bg-white/20 backdrop-blur-sm rounded-2xl p-8">
              
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{percentage}%</div>
                <div className="text-sm text-white/80">Percentage</div>
              </div>

              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{grade}</div>
                <div className="text-sm text-white/80">Grade</div>
              </div>

              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{points}/100</div>
                <div className="text-sm text-white/80">Points</div>
              </div>

            </div>

            <div className="text-center mt-8">
              <p className="text-2xl font-semibold">{getGradeMessage(grade)}</p>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white text-gray-800 font-bold py-4 rounded-xl hover:bg-gray-50 transition-all shadow-lg flex items-center justify-center space-x-3"
            >
              <FontAwesomeIcon icon={faHome} />
              <span>Back to Dashboard</span>
            </button>

            <button
              onClick={() => navigate(`/test-info/${quiz.exerciseType}`)}
              className={`bg-gradient-to-r ${getGradient()} text-white font-bold py-4 rounded-xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center space-x-3`}
            >
              <FontAwesomeIcon icon={faRedo} />
              <span>Take New Test</span>
            </button>
          </div>

          {/* Detailed Results */}
          <div className="bg-white rounded-3xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Results</h2>
            
            <div className="space-y-4">
              {exerciseDetails.map((exercise, index) => {
                const attempt = exercise.solutionAttempts && exercise.solutionAttempts.length > 0 
                  ? exercise.solutionAttempts[0] 
                  : null;
                const isCorrect = attempt?.correct || false;
                const userAnswer = attempt?.userAnswer || 'No answer';
                const correctAnswer = attempt?.correctAnswer;
                
                return (
                  <div
                    key={exercise.exerciseId}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                    }`}
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isCorrect ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        <FontAwesomeIcon
                          icon={isCorrect ? faCheckCircle : faTimesCircle}
                          className="text-white text-xl"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">Question {index + 1}</p>
                        <p className="text-gray-600 font-mono text-lg">{exercise.problem}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="mb-2">
                        <p className="text-sm text-gray-500">Your Answer:</p>
                        <p className={`font-mono font-bold text-lg ${
                          isCorrect ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {userAnswer}
                        </p>
                      </div>
                      {!isCorrect && correctAnswer && (
                        <div>
                          <p className="text-sm text-gray-500">Correct Answer:</p>
                          <p className="font-mono font-bold text-lg text-green-600">
                            {correctAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TestResultsPage;
