import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExerciseType } from '../types';
import Sidebar from '../components/sidebar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTimes, faDivide, faClock, faTrophy, faPlay } from '@fortawesome/free-solid-svg-icons';
import plusIcon from '../assets/icons/plus.svg';
import multiplyIcon from '../assets/icons/multiplication.svg';
import derivativeIcon from '../assets/icons/derivative.svg';

const TestInfoPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();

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
            gradient: 'from-gray-400 to-gray-600',
            example: '',
        };
    }
};

  const testInfo = getTestInfo();

  const handleStartTest = () => {
    navigate(`/test/${type}`);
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

          <div className={`bg-gradient-to-br ${testInfo.gradient} rounded-3xl p-12 shadow-2xl text-white mb-8`}>
            
            <div className="flex justify-center mb-6">
            <img src={testInfo.icon} alt={type} className={`w-32 h-32 ${testInfo.rotation}`}></img>
            </div>

            <h1 className="text-4xl font-bold text-center mb-4">{testInfo.title}</h1>
            <p className="text-xl text-center text-white/90 mb-8">{testInfo.description}</p>

            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-8">
              <div className="grid grid-cols-3 gap-6 text-center">
                
                <div>
                  <div className="text-4xl font-bold mb-2">10</div>
                  <div className="text-sm text-white/80">Questions</div>
                </div>

                <div>
                  <div className="text-4xl font-bold mb-2">100</div>
                  <div className="text-sm text-white/80">Points Possible</div>
                </div>

                <div>
                  <FontAwesomeIcon icon={faClock} className="text-4xl mb-2" />
                  <div className="text-sm text-white/80">Timed</div>
                </div>

              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 mb-8">
              <p className="text-sm text-white/70 mb-2 text-center">Example Question:</p>
              <p className="text-2xl font-mono text-center">{testInfo.example}</p>
            </div>

            <button
              onClick={handleStartTest}
              className="w-full bg-white text-gray-800 font-bold py-5 rounded-xl hover:bg-white/90 transition-all shadow-lg text-2xl flex items-center justify-center space-x-3"
            >
              <FontAwesomeIcon icon={faPlay} />
              <span>Start Test</span>
            </button>

          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Instructions:</h3>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <span className="text-pink-500 mr-2">•</span>
                <span>You will be presented with 10 questions, one at a time</span>
              </li>
              <li className="flex items-start">
                <span className="text-pink-500 mr-2">•</span>
                <span>Submit your answer for each question to proceed to the next</span>
              </li>
              <li className="flex items-start">
                <span className="text-pink-500 mr-2">•</span>
                <span>Your test will be timed from start to finish</span>
              </li>
              <li className="flex items-start">
                <span className="text-pink-500 mr-2">•</span>
                <span>Complete all questions to save your attempt and see your results</span>
              </li>
              <li className="flex items-start">
                <span className="text-pink-500 mr-2">•</span>
                <span className="font-semibold text-gray-700">Warning: If you leave before completing, your progress will not be saved!</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TestInfoPage;