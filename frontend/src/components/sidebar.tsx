import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faBookOpen,
  faChartBar,
  faUser,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const topMenuItems = [
    { path: "/dashboard", label: "Dashboard", icon: faHome },
    { path: "/exercises", label: "Exercises", icon: faBookOpen },
    { path: "/statistics", label: "Statistics", icon: faChartBar },
  ];

  const bottomMenuItems = [
    { path: "/profile", label: "My profile", icon: faUser },
  ];

  return (
<div className="w-[300px] h-screen bg-[#26214A] fixed left-0 top-0 flex flex-col justify-between rounded-r-3xl">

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
      </div>

      {/* Logout + Footer */}
      <div className="pb-8 px-6">
        {/* Divider */}
        <div className="border-t border-white/20 mb-4"></div>

        {/* Log Out Button */}
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-3 px-6 py-3 w-full text-white/70 hover:bg-white/10 rounded-full transition-all mb-6"
        >
          <FontAwesomeIcon icon={faRightFromBracket} className="w-5 h-5" />
          <span className="font-medium">Log Out</span>
        </button>

        {/* Footer */}
        <p className="text-white/40 text-xs text-left">
          AIC Group 11, WS 25
        </p>
      </div>
    </div>
  );
};

export default Sidebar;