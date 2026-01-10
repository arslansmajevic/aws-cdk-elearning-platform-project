import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import ExerciseCard from '../components/exercisecard';
import { ExerciseType } from '../types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGraduationCap, faCamera, faCalculator } from '@fortawesome/free-solid-svg-icons';
import plusIcon from '../assets/icons/plus.svg';
import multiplyIcon from '../assets/icons/multiplication.svg';
import derivativeIcon from '../assets/icons/derivative.svg';
import { fetchProfile, getUserEmail, getUserGivenName, getUserFamilyName, Quiz } from '../services/api';

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [userEmail, setUserEmail] = useState('');
  const [userFirstName, setUserFirstName] = useState('');
  const [userLastName, setUserLastName] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const email = getUserEmail() || '';
      const firstName = getUserGivenName();
      const lastName = getUserFamilyName();
      
      setUserEmail(email);
      setUserFirstName(firstName);
      setUserLastName(lastName);
      
      // Fetch quizzes/profile from backend
      const profileData = await fetchProfile(email);
      setQuizzes(profileData);
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics from quizzes
  const calculateStats = () => {
    const totalExercises = quizzes.reduce((sum, quiz) => {
      return sum + quiz.lastAnsweredQuestion;
    }, 0);
    
    const totalPoints = quizzes.reduce((sum, quiz) => {
      return sum + Math.round(quiz.score * 10);
    }, 0);
    
    return {
      exercisesTaken: totalExercises,
      pointsEarned: totalPoints,
    };
  };

  const stats = calculateStats();

  // Get recent exercises from quizzes
  const getRecentExercises = () => {
    return quizzes
      .filter(quiz => quiz.lastAnsweredQuestion > 0)
      .sort((a, b) => b.lastAnsweredQuestion - a.lastAnsweredQuestion)
      .slice(0, 2)
      .map((quiz, index) => ({
        id: quiz.quizId,
        type: quiz.exerciseType,
        date: new Date().toLocaleDateString('en-GB'), // TODO: Add actual date from backend
        points: `${Math.round(quiz.score * 10)}/10`,
      }));
  };

  const recentExercises = getRecentExercises();

  const handleExerciseClick = (type: ExerciseType) => {
    navigate(`/test-info/${type}`);
  };

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      
      <Sidebar />

      {/* Main Content */}
      <div className="ml-[300px] flex-1 p-8 pt-12">
        
      {/* Welcome Message */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-600">
          Ready for some math, {userFirstName}? <FontAwesomeIcon icon={faCalculator} />
        </h1>
      </div>

        {/* Exercises Section */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">Exercises</h2>
          
          {/* Exercise Cards */}
          <div className="grid grid-cols-3 gap-5 max-w-4xl">
            <ExerciseCard
              type={ExerciseType.ADDITION}
              title="Addition"
              gradient="bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-500"
              icon={<img src={plusIcon} alt="plus" className="w-20 h-20 scale-150 rotate-12" />}
              onClick={() => handleExerciseClick(ExerciseType.ADDITION)}
            />

            <ExerciseCard
              type={ExerciseType.MULTIPLICATION}
              title="Multiplication"
              gradient="bg-gradient-to-br from-purple-400 via-pink-400 to-blue-500"
              icon={<img src={multiplyIcon} alt="multiply" className="w-20 h-20 scale-120" />}
              onClick={() => handleExerciseClick(ExerciseType.MULTIPLICATION)}
            />

            <ExerciseCard
              type={ExerciseType.DERIVATIVES}
              title="Derivatives"
              gradient="bg-gradient-to-br from-pink-400 via-red-400 to-orange-400"
              icon={<img src={derivativeIcon} alt="derivative" className="w-20 h-20 scale-150 rotate-[347deg]" />}
              onClick={() => handleExerciseClick(ExerciseType.DERIVATIVES)}
            />
          </div>
        </div>

        {/* User Profile Card */}
        <div className="fixed top-24 right-8 bg-white rounded-3xl p-8 shadow-lg w-80 z-40">
          {/* Profile Picture */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center overflow-hidden">
                {profilePreview ? (
                  <img 
                    src={profilePreview} 
                    alt="Profile" 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <FontAwesomeIcon icon={faGraduationCap} className="text-white text-4xl" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-pink-500 rounded-full p-2.5 cursor-pointer hover:bg-pink-600 transition-colors shadow-lg">
                <FontAwesomeIcon icon={faCamera} className="text-white w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* User Info */}
          <h3 className="text-center text-xl font-bold text-gray-800">
              {userFirstName} {userLastName}
          </h3>
          <p className="text-center text-gray-500 text-sm mb-6">{userEmail}</p>
          {/* Stats */}
          <div className="flex justify-around">
            <div className="text-center">
              <p className="text-gray-500 text-xs mb-1">Exercises taken</p>
              <p className="text-3xl font-bold text-gray-800">{stats.exercisesTaken}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 text-xs mb-1">Points earned</p>
              <p className="text-3xl font-bold text-gray-800">{stats.pointsEarned}</p>
            </div>
          </div>
        </div>

        {/* Recent Exercises*/}
        <div className="fixed top-[430px] right-8 w-80 z-40">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Recent exercises</h3>
          
          <div className="space-y-3">
            {recentExercises.length > 0 ? (
              recentExercises.map((exercise) => (
                <div
                  key={exercise.id}
                  className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 flex items-center space-x-4 shadow-md"
                >
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                    <FontAwesomeIcon 
                      icon={faGraduationCap} 
                      className="text-purple-500 text-xl" 
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 capitalize text-sm">{exercise.type}</h4>
                    <p className="text-xs text-gray-600">Date: {exercise.date}</p>
                    <p className="text-xs text-gray-600">Points: {exercise.points}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 text-center">
                <p className="text-gray-600 text-sm">No exercises completed yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Section */}
        <div className="mb-12 mr-96">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Statistics</h2>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-gray-800">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <span className="text-xl font-semibold text-gray-700">2025</span>
              <button className="text-gray-600 hover:text-gray-800">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>

          {/* Placeholder for stats */}
          <div className="bg-white rounded-3xl p-12 shadow-lg">
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-400 text-2xl font-medium">Coming Soon...</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;