import React from "react";

function Header({ darkMode, setDarkMode }) {
  return (
    <div className="mb-12 relative">
      <div className="absolute -top-16 left-1/4 w-80 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pb-6 border-b border-gray-500/10">
        <div className="flex items-center gap-5 text-center sm:text-left">
          <div
            className={`relative w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
              darkMode
                ? "bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-pink-500 shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                : "bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 shadow-[0_8px_25px_rgba(239,68,68,0.25)]"
            } transition-all duration-500`}
          >
            <div className="absolute inset-0 rounded-2xl bg-white/20 animate-ping opacity-25" />
            <span className="text-3xl text-white select-none animate-pulse-slow">⚕️</span>
          </div>

          <div className="space-y-1">
            <h1
              className={`text-4xl font-extrabold tracking-tight bg-clip-text text-transparent ${
                darkMode
                  ? "bg-gradient-to-r from-white via-fuchsia-100 to-pink-300"
                  : "bg-gradient-to-r from-gray-900 via-purple-950 to-indigo-950"
              }`}
            >
              Diabetes Risk Predictor
            </h1>
            <p
              className={`text-xs font-semibold tracking-wide uppercase ${
                darkMode ? "text-purple-400" : "text-purple-600"
              }`}
            >
              Advanced Machine Learning Diagnostic Console
            </p>
          </div>
        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 ${
            darkMode
              ? "bg-gray-800/60 backdrop-blur-xl border border-gray-700/50 text-yellow-400 hover:text-yellow-300 hover:border-yellow-400/30 shadow-[0_0_15px_rgba(250,204,21,0.1)]"
              : "bg-white border border-gray-200 text-gray-800 hover:text-purple-600 hover:border-purple-200 shadow-[0_8px_20px_rgba(0,0,0,0.05)]"
          }`}
          aria-label="Toggle Theme"
        >
          <span className="text-xl transition-transform duration-500 hover:rotate-45">
            {darkMode ? "☀️" : "🌙"}
          </span>
        </button>
      </div>
    </div>
  );
}

export default Header;
