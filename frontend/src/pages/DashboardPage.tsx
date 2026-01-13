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
import { fetchProfile, getUserEmail, getUserGivenName, getUserFamilyName, Quiz, uploadProfileImage, getProfileImage } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [userEmail, setUserEmail] = useState('');
  const [userFirstName, setUserFirstName] = useState('');
  const [userLastName, setUserLastName] = useState('');

  useEffect(() => {
    // Check if user is authenticated
    const email = getUserEmail();
    if (!email) {
      navigate('/login');
      return;
    }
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
      
      const [profileData, imageUrl] = await Promise.all([
        fetchProfile(email),
        getProfileImage(email)
      ]);

      setQuizzes(profileData);

      if (imageUrl) {
        setProfilePreview(imageUrl);
      }
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = () => {
    const totalExercises = quizzes.reduce((sum, quiz) => {
      return sum + quiz.lastAnsweredQuestion;
    }, 0);
    
    const totalPoints = quizzes.reduce((sum, quiz) => {
      return sum + (quiz.score * 10); 
    }, 0);
    
    return {
      exercisesTaken: totalExercises,
      pointsEarned: totalPoints,
    };
  };
  const stats = calculateStats();

  const getRecentExercises = () => {
    const quizzesWithAnswers = quizzes.filter(quiz => quiz.lastAnsweredQuestion > 0);
    
    // Sort by lastAnsweredAt timestamp (most recent first)
    const sorted = [...quizzesWithAnswers].sort((a, b) => {
      const dateA = a.lastAnsweredAt || '';
      const dateB = b.lastAnsweredAt || '';
      return dateB.localeCompare(dateA);
    });
    
    const recent = sorted.slice(0, 2);
    
    return recent.map((quiz, index) => ({
      id: quiz.quizId,
      type: quiz.exerciseType,
      date: new Date().toLocaleDateString('en-GB'),
      points: `${quiz.score * 10}/100`, 
    }));
  };

  const recentExercises = getRecentExercises();

  const getInProgressQuizzes = () => {
    return quizzes
      .filter(quiz => !quiz.finished && quiz.lastAnsweredQuestion > 0 && quiz.exerciseIds && quiz.exerciseIds.length > 0)
      .sort((a, b) => {
        const dateA = a.lastAnsweredAt || '';
        const dateB = b.lastAnsweredAt || '';
        return dateB.localeCompare(dateA);
      })
      .map(quiz => ({
        id: quiz.quizId,
        type: quiz.exerciseType,
        progress: quiz.lastAnsweredQuestion,
        total: quiz.exerciseIds.length,
        percentage: Math.round((quiz.lastAnsweredQuestion / quiz.exerciseIds.length) * 100),
      }));
  };

  const inProgressQuizzes = getInProgressQuizzes();

  const handleExerciseClick = (type: ExerciseType) => {
    navigate(`/test-info/${type}`);
  };

const handleProfilePictureChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && userEmail) {
      const reader = new FileReader();
      
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        setProfilePreview(base64String); 

        try {
          await uploadProfileImage(userEmail, base64String);
          console.log("Image uploaded successfully!");
        } catch (error) {
          console.error("Failed to save image", error);
          alert("Failed to save profile picture.");
        }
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

      <div className="ml-[300px] flex-1 p-8 pt-12">
        
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-600">
            Ready for some math, {userFirstName}? <FontAwesomeIcon icon={faCalculator} />
          </h1>
        </div>

        <div className="mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">Exercises</h2>
          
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
              type={ExerciseType.DERIVATIVE}
              title="Derivative"
              gradient="bg-gradient-to-br from-pink-400 via-red-400 to-orange-400"
              icon={<img src={derivativeIcon} alt="derivative" className="w-20 h-20 scale-150 rotate-[347deg]" />}
              onClick={() => handleExerciseClick(ExerciseType.DERIVATIVE)}
            />
          </div>
        </div>

        <div className="fixed top-24 right-8 bg-white rounded-3xl p-8 shadow-lg w-80 z-40">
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

          <h3 className="text-center text-xl font-bold text-gray-800">
            {userFirstName} {userLastName}
          </h3>
          <p className="text-center text-gray-500 text-sm mb-6">{userEmail}</p>
          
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

        {/* In Progress Quizzes Section */}
        <div className="mb-12 mr-96">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Continue Where You Left Off</h2>
            <p className="text-gray-600 mt-2">Resume your in-progress quizzes</p>
          </div>

          {inProgressQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {inProgressQuizzes.map((quiz) => {
                const getGradient = () => {
                  switch (quiz.type) {
                    case ExerciseType.ADDITION:
                      return 'from-cyan-400 via-blue-400 to-purple-500';
                    case ExerciseType.MULTIPLICATION:
                      return 'from-purple-400 via-pink-400 to-blue-500';
                    case ExerciseType.DERIVATIVE:
                      return 'from-pink-400 via-red-400 to-orange-400';
                    default:
                      return 'from-gray-400 to-gray-600';
                  }
                };

                return (
                  <div
                    key={quiz.id}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => navigate(`/test/${quiz.type}?quizId=${quiz.id}`)}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getGradient()} flex items-center justify-center`}>
                          <FontAwesomeIcon icon={faGraduationCap} className="text-white text-2xl" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 capitalize">{quiz.type}</h3>
                          <p className="text-gray-600 text-sm">
                            {quiz.progress} of {quiz.total} questions answered
                          </p>
                        </div>
                      </div>
                      <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all shadow-md">
                        Continue
                      </button>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full bg-gradient-to-r ${getGradient()} transition-all duration-500`}
                        style={{ width: `${quiz.percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-right text-sm text-gray-500 mt-2">{quiz.percentage}% complete</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 shadow-lg">
              <div className="flex items-center justify-center h-40">
                <div className="text-center">
                  <p className="text-gray-400 text-xl font-medium mb-2">There are currently no quizzes in progress</p>
                  <p className="text-gray-500">Start a new quiz to see it here!</p>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
