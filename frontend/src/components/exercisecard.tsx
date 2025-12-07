import React from 'react';
import { ExerciseType } from '../types';

interface ExerciseCardProps {
  type: ExerciseType;
  title: string;
  gradient: string;
  icon: React.ReactNode;
 onClick: () => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ 
  type, 
  title, 
  gradient, 
  icon,
  onClick 
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative ${gradient} rounded-3xl p-8 cursor-pointer hover:scale-105 transition-transform shadow-xl`}
    >
      {/* Heart Icon */}
      <button className="absolute top-4 right-4 bg-white/30 backdrop-blur-sm rounded-full p-2 hover:bg-white/50 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="white" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      </button>

      {/* Icon/Symbol */}
      <div className="text-8xl mb-4 flex justify-center items-center h-32">
        {icon}
      </div>

      {/* Title */}
      <h3 className="text-white text-2xl font-bold text-center">
        {title}
      </h3>
    </div>
  );
};

export default ExerciseCard;