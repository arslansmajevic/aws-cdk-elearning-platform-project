import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExerciseType } from '../types';
import Sidebar from '../components/sidebar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faCheckCircle, faSpinner, faEye } from '@fortawesome/free-solid-svg-icons';
import plusIcon from '../assets/icons/plus.svg';
import multiplyIcon from '../assets/icons/multiplication.svg';
import derivativeIcon from '../assets/icons/derivative.svg';
import { fetchProfile, getUserEmail, Quiz } from '../services/api';

const TestInfoPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    loadQuizHistory();
  }, [type]);

  const loadQuizHistory = async () => {
    try {
      setLoading(true);
      const email = getUserEmail() || '';
      const profileData = await fetchProfile(email);
      
      // Filter quizzes for specific exercise type
      const filteredQuizzes = profileData.filter(
        quiz => quiz.exerciseType === type
      );
      
      setQuizzes(filteredQuizzes);
    } catch (error) {
      console.error('Error loading quiz history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTestInfo = () => {
    switch (type) {
      case 'addition':
        return {
          title: 'Addition Test',
          description: 'Test your addition skills with 10 randomly generated problems',
          icon: plusIcon,
          rotation: 'rotate-12',
          gradient: 'from-cyan-400 via-blue-400 to-purple-500',
          example: '25 + 37 = ?',
        };
      case 'multiplication':
        return {
          title: 'Multiplication Test',
          description: 'Test your multiplication skills with 10 randomly generated problems',
          icon: multiplyIcon,
          rotation: 'rotate-0',
          gradient: 'from-purple-400 via-pink-400 to-blue-500',
          example: '8 × 7 = ?',
        };
      case 'derivatives':
        return {
          title: 'Derivatives Test',
          description: 'Test your calculus skills by finding derivatives of 10 functions',
          icon: derivativeIcon,
          rotation: 'rotate-[347deg]',
          gradient: 'from-pink-400 via-red-400 to-orange-400',
          example: 'f(x) = 3x² + 2x + 1, find f\'(x)',
        };
      default:
        return {
          title: 'Test',
          description: '',
          icon: plusIcon,
          rotation: '',
          gradient: 'from-gray-400 to-gray-600',
          example: '',
        };
    }
  };

  const testInfo = getTestInfo();

  const handleStartNewTest = () => {
    navigate(`/test/${type}`);
  };

  const handleViewResults = (quizId: string) => {
    navigate(`/results/${quizId}`);
  };

  const handleContinueQuiz = (quizId: string) => {
    navigate(`/test/${type}?quizId=${quizId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      <Sidebar />

      <div className="ml-[300px] flex-1 p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl">
          
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-6 flex items-center text-gray-600 hover:text-gray-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 mr-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Back to Dashboard
          </button>

          {/* Test Info Card */}
          <div className={`bg-gradient-to-br ${testInfo.gradient} rounded-3xl p-12 shadow-2xl text-white mb-8`}>
            
            <div className="flex justify-center mb-6">
              <img src={testInfo.icon} alt={type} className={`w-32 h-32 ${testInfo.rotation}`} />
            </div>

            <h1 className="text-4xl font-bold text-center mb-4">{testInfo.title}</h1>
            <p className="text-xl text-center text-white/90 mb-8">{testInfo.description}</p>

            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-8">
              <div className="grid grid-cols-2 gap-6 text-center">
                
                <div>
                  <div className="text-4xl font-bold mb-2">10</div>
                  <div className="text-sm text-white/80">Questions</div>
                </div>

                <div>
                  <div className="text-4xl font-bold mb-2">10</div>
                  <div className="text-sm text-white/80">Points Possible</div>
                </div>

              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-8">
              <p className="text-sm text-white/70 mb-2 text-center">Example Question:</p>
              <p className="text-2xl font-mono text-center">{testInfo.example}</p>
            </div>

            <button
              onClick={handleStartNewTest}
              className="w-full bg-white text-gray-800 font-bold py-5 rounded-xl hover:bg-white/90 transition-all shadow-lg text-2xl flex items-center justify-center space-x-3"
            >
              <FontAwesomeIcon icon={faPlay} />
              <span>Start New Test</span>
            </button>

          </div>

          {/* Quiz History */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Your Quiz History</h3>
            
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="text-gray-400">Loading...</div>
              </div>
            ) : quizzes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">No quizzes yet</p>
                <p className="text-gray-500 text-sm mt-2">Start your first quiz to see your history here!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {quizzes.map((quiz, index) => (
                  <div
                    key={quiz.quizId}
                    className={`rounded-xl p-4 shadow-sm border-2 ${
                      quiz.finished
                        ? 'bg-green-50 border-green-200'
                        : 'bg-orange-50 border-orange-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      
                      {/* Status & Number */}
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <FontAwesomeIcon
                          icon={quiz.finished ? faCheckCircle : faSpinner}
                          className={`text-lg ${
                            quiz.finished ? 'text-green-600' : 'text-orange-600'
                          }`}
                        />
                        <div>
                          <p className="font-bold text-gray-800 text-sm">
                            Quiz #{quizzes.length - index}
                          </p>
                          <p className={`text-xs ${
                            quiz.finished ? 'text-green-700' : 'text-orange-700'
                          }`}>
                            {quiz.finished ? 'Completed' : 'In Progress'}
                          </p>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center space-x-6 flex-1 justify-center">
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Progress</p>
                          <p className="text-lg font-bold text-gray-800">
                            {quiz.lastAnsweredQuestion}/{quiz.exerciseIds.length}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Score</p>
                          <p className="text-lg font-bold text-gray-800">
                            {Math.round(quiz.score * 10)}/10
                          </p>
                        </div>
                        <div className="w-32">
                          <div className="bg-white rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full ${
                                quiz.finished
                                  ? 'bg-green-600'
                                  : 'bg-orange-600'
                              }`}
                              style={{
                                width: `${(quiz.lastAnsweredQuestion / quiz.exerciseIds.length) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="flex-shrink-0">
                        {quiz.finished ? (
                          <button
                            onClick={() => handleViewResults(quiz.quizId)}
                            className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors text-sm flex items-center space-x-2"
                          >
                            <FontAwesomeIcon icon={faEye} />
                            <span>View</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleContinueQuiz(quiz.quizId)}
                            className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors text-sm flex items-center space-x-2"
                          >
                            <FontAwesomeIcon icon={faPlay} />
                            <span>Continue</span>
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default TestInfoPage;