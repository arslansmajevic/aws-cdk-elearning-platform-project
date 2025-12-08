import React, { JSX, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ExerciseType, Exercise } from '../types';
import Sidebar from '../components/sidebar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrophy, faClock, faCheckCircle, faTimesCircle, faHome, faRedo, faStar, faBook } from '@fortawesome/free-solid-svg-icons';
import plusIcon from '../assets/icons/plus.svg';
import minusIcon from '../assets/icons/minus.svg';
import derivativeIcon from '../assets/icons/derivative.svg';
import { faThumbsUp } from '@fortawesome/free-regular-svg-icons';

interface TestResultsState {
  score: number;
  totalQuestions: number;
  answers: string[];
  results: boolean[];
  exercises: Exercise[];
  duration: number;
  exerciseType: string;
}

const TestResultsPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as TestResultsState;

  useEffect(() => {
    // Redirect if no state (user navigated directly without completing test)
    if (!state) {
      navigate('/dashboard');
    } else {
      // TODO: Save test attempt to backend
      console.log('Saving test attempt:', state);
    }
  }, [state, navigate]);

  if (!state) {
    return null;
  }

  const { score, totalQuestions, answers, results, exercises, duration, exerciseType } = state;

  const calculateGrade = (score: number, total: number): number => {
    const ratio = score / total;
    if (ratio > 0.87) return 1;
    if (ratio >= 0.74) return 2;
    if (ratio >= 0.59) return 3;
    if (ratio >= 0.49) return 4;
    return 5;
  };

  const grade = calculateGrade(score, totalQuestions);
  const percentage = Math.round((score / totalQuestions) * 100);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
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

  const getIcon = () => {
    switch (type) {
      case 'addition':
        return plusIcon;
      case 'multiplication':
        return minusIcon;
      case 'derivatives':
        return derivativeIcon;
      default:
        return plusIcon;
    }
  };

  const getGradeColor = (grade: number): string => {
    if (grade === 1) return 'text-green-600';
    if (grade === 2) return 'text-blue-600';
    if (grade === 3) return 'text-yellow-600';
    if (grade === 4) return 'text-orange-600';
    return 'text-red-600';
  };

  const getGradeMessage = (grade: number): JSX.Element => {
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
            <p className="text-gray-600 capitalize">{type} Test Results</p>
          </div>

          <div className={`bg-gradient-to-br ${getGradient()} rounded-3xl p-12 shadow-2xl text-white mb-8`}>
            <div className="text-center mb-8">
              <div className="text-7xl font-bold mb-2">{score}/{totalQuestions}</div>
              <div className="text-2xl text-white/90">Correct Answers</div>
            </div>

            <div className="grid grid-cols-3 gap-6 bg-white/20 backdrop-blur-sm rounded-2xl p-8">
              
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{percentage}%</div>
                <div className="text-sm text-white/80">Score</div>
              </div>

              <div className="text-center">
                <div className="text-4xl font-bold mb-2">{grade}</div>
                <div className="text-sm text-white/80">Grade</div>
              </div>

              <div className="text-center">
                <FontAwesomeIcon icon={faClock} className="text-3xl mb-2" />
                <div className="text-xl font-bold">{formatTime(duration)}</div>
                <div className="text-sm text-white/80">Time</div>
              </div>

            </div>

            <div className="text-center mt-8">
              <p className="text-2xl font-semibold">{getGradeMessage(grade)}</p>
            </div>

          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white text-gray-800 font-bold py-4 rounded-xl hover:bg-gray-50 transition-all shadow-lg flex items-center justify-center space-x-3"
            >
              <FontAwesomeIcon icon={faHome} />
              <span>Back to Dashboard</span>
            </button>

            <button
              onClick={() => navigate(`/test-info/${type}`)}
              className={`bg-gradient-to-r ${getGradient()} text-white font-bold py-4 rounded-xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center space-x-3`}
            >
              <FontAwesomeIcon icon={faRedo} />
              <span>Retake Test</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Detailed Results</h2>
            
            <div className="space-y-4">
              {exercises.map((exercise, index) => (
                <div
                  key={exercise.id}
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    results[index] ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      results[index] ? 'bg-green-500' : 'bg-red-500'
                    }`}>
                      <FontAwesomeIcon
                        icon={results[index] ? faCheckCircle : faTimesCircle}
                        className="text-white text-xl"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">Question {index + 1}</p>
                      <p className="text-gray-600 font-mono">{exercise.question}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Your Answer:</p>
                    <p className={`font-mono font-bold ${
                      results[index] ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {answers[index]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TestResultsPage;