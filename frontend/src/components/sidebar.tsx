import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faBookOpen,
  faChartBar,
  faRightFromBracket,
  faPlus,
  faTimes,
  faSquareRootVariable,
  faChevronDown,
  faChevronUp,
} from "@fortawesome/free-solid-svg-icons";
import { logout } from "../services/api";

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [exercisesExpanded, setExercisesExpanded] = useState(false);

  const topMenuItems = [
    { path: "/dashboard", label: "Dashboard", icon: faHome },
  ];

  const exerciseTypes = [
    { path: "/test-info/addition", label: "Addition", icon: faPlus },
    { path: "/test-info/multiplication", label: "Multiplication", icon: faTimes },
    { path: "/test-info/derivative", label: "Derivative", icon: faSquareRootVariable },
  ];

  const bottomMenuItems = [
    { path: "/statistics", label: "Statistics", icon: faChartBar },
  ];

  // Check if any exercis is active
  const isExerciseActive = () => {
    return (
      location.pathname === "/exercises" ||
      exerciseTypes.some((ex) => location.pathname.includes(ex.path)) ||
      location.pathname.includes("/test/")
    );
  };

  return (
    <div className="w-[300px] h-screen bg-[#26214A] fixed left-0 top-0 flex flex-col justify-between rounded-r-3xl z-50">
      {/* Navigation Items */}
      <div className="pt-20 px-6">
        {topMenuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 rounded-full transition-all duration-300 mb-2
                ${
                  active
                    ? "bg-white text-[#26214A] shadow-lg px-6 py-3"
                    : "text-white/70 hover:bg-white/10 px-6 py-3"
                }
              `}
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}

        {/* Exercises with Submenu */}
        <div className="mb-2">
          <button
            onClick={() => setExercisesExpanded(!exercisesExpanded)}
            className={`
              flex items-center justify-between gap-3 rounded-full transition-all duration-300 w-full
              ${
                isExerciseActive()
                  ? "bg-white text-[#26214A] shadow-lg px-6 py-3"
                  : "text-white/70 hover:bg-white/10 px-6 py-3"
              }
            `}
          >
            <div className="flex items-center gap-3">
              <FontAwesomeIcon icon={faBookOpen} className="w-5 h-5" />
              <span className="font-medium">Exercises</span>
            </div>
            <FontAwesomeIcon
              icon={exercisesExpanded ? faChevronUp : faChevronDown}
              className="w-4 h-4"
            />
          </button>

          {/* Exercise Types */}
          {exercisesExpanded && (
            <div className="mt-2 ml-4 space-y-1">
              {exerciseTypes.map((exercise) => {
                const active =
                  location.pathname.includes(exercise.path) ||
                  location.pathname.includes(`/test/${exercise.path.split("/").pop()}`);
                return (
                  <Link
                    key={exercise.path}
                    to={exercise.path}
                    className={`
                      flex items-center gap-3 rounded-full transition-all duration-300 py-2 px-4 text-sm
                      ${
                        active
                          ? "bg-white/20 text-white"
                          : "text-white/60 hover:bg-white/10 hover:text-white/80"
                      }
                    `}
                  >
                    <FontAwesomeIcon icon={exercise.icon} className="w-4 h-4" />
                    <span className="font-medium">{exercise.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Stats */}
        {bottomMenuItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`
                flex items-center gap-3 rounded-full transition-all duration-300 mb-2
                ${
                  active
                    ? "bg-white text-[#26214A] shadow-lg px-6 py-3"
                    : "text-white/70 hover:bg-white/10 px-6 py-3"
                }
              `}
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Logout + Footer */}
      <div className="pb-8 px-6">
        {/* Divider */}
        <div className="border-t border-white/20 mb-4"></div>

        {/* Log Out Button */}
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="flex items-center gap-3 px-6 py-3 w-full text-white/70 hover:bg-white/10 rounded-full transition-all mb-6"
        >
          <FontAwesomeIcon icon={faRightFromBracket} className="w-5 h-5" />
          <span className="font-medium">Log Out</span>
        </button>

        {/* Footer */}
        <p className="text-white/40 text-xs text-left">AIC Group 11, WS 25</p>
      </div>
    </div>
  );
};

export default Sidebar;
