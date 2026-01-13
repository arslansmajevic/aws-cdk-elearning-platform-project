import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/sidebar';
import plusIcon from '../assets/icons/plus.svg';
import multiplyIcon from '../assets/icons/multiplication.svg';
import derivativeIcon from '../assets/icons/derivative.svg';
import { fetchProfile, getUserEmail, Quiz } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const StatisticsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [timePeriod, setTimePeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('weekly');

  useEffect(() => {
    const email = getUserEmail();
    if (!email) {
      navigate('/login');
      return;
    }
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const email = getUserEmail() || '';
      const profileData = await fetchProfile(email);
      setQuizzes(profileData);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics for each exercise type
  const getExerciseTypeStats = (type: 'addition' | 'multiplication' | 'derivative') => {
    const typeQuizzes = quizzes.filter(q => q.exerciseType === type && q.finished);
    const totalQuizzes = typeQuizzes.length;
    const totalScore = typeQuizzes.reduce((sum, q) => sum + q.score, 0);
    const bestScore = typeQuizzes.length > 0 ? Math.max(...typeQuizzes.map(q => q.score)) : 0;
    const avgScore = totalQuizzes > 0 ? (totalScore / totalQuizzes).toFixed(1) : '0.0';
    
    return {
      totalQuizzes,
      avgScore,
      bestScore,
    };
  };

  // Calculate overall performance stats
  const getOverallStats = () => {
    const finishedQuizzes = quizzes.filter(q => q.finished && typeof q.score === 'number');
    const totalQuizzes = finishedQuizzes.length;
    const totalScore = finishedQuizzes.reduce((sum, q) => sum + (q.score || 0), 0);
    const totalQuestions = finishedQuizzes.reduce((sum, q) => sum + q.exerciseIds.length, 0);
    const totalCorrect = finishedQuizzes.reduce((sum, q) => sum + (q.score || 0), 0);
    const perfectScores = finishedQuizzes.filter(q => q.score === 10).length;
    
    const avgScore = totalQuizzes > 0 ? (totalScore / totalQuizzes).toFixed(1) : '0.0';
    const accuracy = totalQuestions > 0 ? ((totalCorrect / totalQuestions) * 100).toFixed(1) : '0.0';
    const perfectRate = totalQuizzes > 0 ? ((perfectScores / totalQuizzes) * 100).toFixed(1) : '0.0';
    
    return {
      totalQuizzes,
      avgScore,
      accuracy,
      perfectRate,
      perfectScores,
    };
  };

  const getStatisticsData = () => {
    const finishedQuizzes = quizzes.filter(q => q.finished);
    
    const additionScores = finishedQuizzes
      .filter(q => q.exerciseType === 'addition')
      .map(q => q.score);
    const multiplicationScores = finishedQuizzes
      .filter(q => q.exerciseType === 'multiplication')
      .map(q => q.score); 
    
    const derivativeScores = finishedQuizzes
      .filter(q => q.exerciseType === 'derivative')
      .map(q => q.score);
    
    const countScores = (scores: number[]) => {
      const counts = Array(11).fill(0);
      scores.forEach(score => {
        if (score >= 0 && score <= 10) {
          counts[score]++;
        }
      });
      return counts;
    };
    
    return {
      addition: countScores(additionScores),
      multiplication: countScores(multiplicationScores),
      derivative: countScores(derivativeScores),
      hasData: finishedQuizzes.length > 0,
    };
  };
    
  const statisticsData = getStatisticsData();

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return `${context.parsed.y} quiz${context.parsed.y !== 1 ? 'zes' : ''}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
        title: {
          display: true,
          text: 'Number of Quizzes',
        }
      },
      x: {
        title: {
          display: true,
          text: 'Score',
        }
      }
    },
  };

  const createChartData = (data: number[], color: string) => ({
    labels: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    datasets: [
      {
        data: data,
        backgroundColor: color,
        borderRadius: 8,
        barThickness: 30,
      },
    ],
  });

  // Performance over time data
  const getPerformanceOverTime = () => {
    const finishedQuizzes = quizzes.filter(q => q.finished && q.lastAnsweredAt);
    
    if (finishedQuizzes.length === 0) {
      return { labels: [], datasets: [], hasData: false };
    }

    // Sort by timestamp
    const sortedQuizzes = [...finishedQuizzes].sort((a, b) => {
      const dateA = new Date(a.lastAnsweredAt!).getTime();
      const dateB = new Date(b.lastAnsweredAt!).getTime();
      return dateA - dateB;
    });

    // Group quizzes by time period
    const groupedData: { [key: string]: { scores: number[], count: number } } = {};

    sortedQuizzes.forEach(quiz => {
      const date = new Date(quiz.lastAnsweredAt!);
      let key = '';

      switch (timePeriod) {
        case 'daily':
          key = date.toISOString().split('T')[0];
          break;
        case 'weekly':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'yearly':
          key = String(date.getFullYear());
          break;
      }

      if (!groupedData[key]) {
        groupedData[key] = { scores: [], count: 0 };
      }
      if (typeof quiz.score === 'number') {
        groupedData[key].scores.push(quiz.score);
        groupedData[key].count++;
      }
    });

    // Create labels and data arrays
    const labels = Object.keys(groupedData).sort();
    const avgScores = labels.map(label => {
      const scores = groupedData[label].scores;
      return scores.reduce((sum, score) => sum + score, 0) / scores.length;
    });

    // Format labels for display
    const formattedLabels = labels.map(label => {
      switch (timePeriod) {
        case 'daily':
          const dailyDate = new Date(label + 'T00:00:00');
          return dailyDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        case 'weekly':
          const weekDate = new Date(label + 'T00:00:00');
          return `Week of ${weekDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
        case 'monthly':
          const [year, month] = label.split('-');
          const monthDate = new Date(parseInt(year), parseInt(month) - 1, 1);
          return monthDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        case 'yearly':
          return label;
        default:
          return label;
      }
    });

    return {
      labels: formattedLabels,
      datasets: [
        {
          label: 'Average Score',
          data: avgScores,
          borderColor: 'rgb(168, 85, 247)',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: 'rgb(168, 85, 247)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        },
      ],
      hasData: true,
    };
  };

  const performanceData = getPerformanceOverTime();

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            return `Average Score: ${context.parsed.y.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
        ticks: {
          stepSize: 1,
        },
        title: {
          display: true,
          text: 'Average Score',
        }
      },
      x: {
        title: {
          display: true,
          text: 'Time Period',
        }
      }
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex items-center justify-center">
        <Sidebar />
        <div className="ml-[300px] flex-1 flex items-center justify-center">
          <div className="text-2xl font-semibold text-gray-600">Loading statistics...</div>
        </div>
      </div>
    );
  }

  const overallStats = getOverallStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-purple-50 flex">
      <Sidebar />

      <div className="ml-[300px] flex-1 p-8 pt-12">
        
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Statistics</h1>
          <p className="text-gray-600">Track your learning progress and performance</p>
        </div>

        {/* Overall Performance Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Overall Performance</h2>
          
          <div className="bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 rounded-3xl p-8 shadow-lg text-white">
            <div className="grid grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm text-white/80 mb-2">Total Quizzes</p>
                <p className="text-4xl font-bold">{overallStats.totalQuizzes}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-white/80 mb-2">Average Score</p>
                <p className="text-4xl font-bold">{overallStats.avgScore}/10</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-white/80 mb-2">Accuracy</p>
                <p className="text-4xl font-bold">{overallStats.accuracy}%</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-white/80 mb-2">Perfect Scores</p>
                <p className="text-4xl font-bold">{overallStats.perfectScores}</p>
                <p className="text-xs text-white/70">({overallStats.perfectRate}%)</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">Performance by Exercise Type</h2>
          
          <div className="grid grid-cols-3 gap-5">
            {/* Addition Stats */}
            {(() => {
              const stats = getExerciseTypeStats('addition');
              return (
                <div className="bg-white rounded-3xl p-6 shadow-lg">
                  <div className="flex items-center mb-4">
                    <img src={plusIcon} alt="addition" className="w-10 h-10 mr-3" />
                    <h3 className="text-xl font-bold text-gray-800">Addition</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Quizzes Completed</p>
                      <p className="text-2xl font-bold text-cyan-600">{stats.totalQuizzes}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average Score</p>
                      <p className="text-2xl font-bold text-cyan-600">{stats.avgScore}/10</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Best Score</p>
                      <p className="text-2xl font-bold text-cyan-600">{stats.bestScore}/10</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Multiplication Stats */}
            {(() => {
              const stats = getExerciseTypeStats('multiplication');
              return (
                <div className="bg-white rounded-3xl p-6 shadow-lg">
                  <div className="flex items-center mb-4">
                    <img src={multiplyIcon} alt="multiplication" className="w-10 h-10 mr-3" />
                    <h3 className="text-xl font-bold text-gray-800">Multiplication</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Quizzes Completed</p>
                      <p className="text-2xl font-bold text-purple-600">{stats.totalQuizzes}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average Score</p>
                      <p className="text-2xl font-bold text-purple-600">{stats.avgScore}/10</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Best Score</p>
                      <p className="text-2xl font-bold text-purple-600">{stats.bestScore}/10</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Derivative Stats */}
            {(() => {
              const stats = getExerciseTypeStats('derivative');
              return (
                <div className="bg-white rounded-3xl p-6 shadow-lg">
                  <div className="flex items-center mb-4">
                    <img src={derivativeIcon} alt="derivative" className="w-10 h-10 mr-3" />
                    <h3 className="text-xl font-bold text-gray-800">Derivative</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Quizzes Completed</p>
                      <p className="text-2xl font-bold text-pink-600">{stats.totalQuizzes}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average Score</p>
                      <p className="text-2xl font-bold text-pink-600">{stats.avgScore}/10</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Best Score</p>
                      <p className="text-2xl font-bold text-pink-600">{stats.bestScore}/10</p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Performance Over Time */}
        <div className="mb-12">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Performance Over Time</h2>
              <p className="text-gray-600 mt-2">Track your average scores across different time periods</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimePeriod('daily')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  timePeriod === 'daily'
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                Daily
              </button>
              <button
                onClick={() => setTimePeriod('weekly')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  timePeriod === 'weekly'
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setTimePeriod('monthly')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  timePeriod === 'monthly'
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setTimePeriod('yearly')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  timePeriod === 'yearly'
                    ? 'bg-purple-500 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                Yearly
              </button>
            </div>
          </div>

          {performanceData.hasData ? (
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <div className="h-80">
                <Line data={performanceData} options={lineChartOptions} />
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 shadow-lg">
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-gray-400 text-2xl font-medium mb-2">No quiz data available</p>
                  <p className="text-gray-500">Complete some quizzes to see your performance trends!</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Score Distribution Charts */}
        <div className="mb-12">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Score Distribution</h2>
            <p className="text-gray-600 mt-2">Detailed breakdown of quiz scores by exercise type</p>
          </div>

          {statisticsData.hasData ? (
            <div className="space-y-6">
              {/* Addition Chart */}
              {statisticsData.addition.some(count => count > 0) && (
                <div className="bg-white rounded-3xl p-8 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <img src={plusIcon} alt="addition" className="w-8 h-8 mr-3" />
                    Addition Scores
                  </h3>
                  <div className="h-64">
                    <Bar 
                      data={createChartData(statisticsData.addition, 'rgba(34, 211, 238, 0.8)')} 
                      options={chartOptions} 
                    />
                  </div>
                </div>
              )}

              {/* Multiplication Chart */}
              {statisticsData.multiplication.some(count => count > 0) && (
                <div className="bg-white rounded-3xl p-8 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <img src={multiplyIcon} alt="multiplication" className="w-8 h-8 mr-3" />
                    Multiplication Scores
                  </h3>
                  <div className="h-64">
                    <Bar 
                      data={createChartData(statisticsData.multiplication, 'rgba(168, 85, 247, 0.8)')} 
                      options={chartOptions} 
                    />
                  </div>
                </div>
              )}

              {/* Derivative Chart */}
              {statisticsData.derivative.some(count => count > 0) && (
                <div className="bg-white rounded-3xl p-8 shadow-lg">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                    <img src={derivativeIcon} alt="derivative" className="w-8 h-8 mr-3" />
                    Derivative Scores
                  </h3>
                  <div className="h-64">
                    <Bar 
                      data={createChartData(statisticsData.derivative, 'rgba(244, 114, 182, 0.8)')} 
                      options={chartOptions} 
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 shadow-lg">
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <p className="text-gray-400 text-2xl font-medium mb-2">No completed quizzes yet</p>
                  <p className="text-gray-500">Complete some quizzes to see your statistics here!</p>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default StatisticsPage;
