import React from "react";

function StatsDashboard({ darkMode, modelMetrics }) {
  let bestAlgorithm = "Random Forest (Tuned)";
  let accuracyRange = "76.0%";
  
  if (modelMetrics && Object.keys(modelMetrics).length > 0) {
    let bestAcc = 0;
    let bestName = "";
    Object.entries(modelMetrics).forEach(([name, metrics]) => {
      if (metrics.Accuracy > bestAcc) {
        bestAcc = metrics.Accuracy;
        bestName = name;
      }
    });
    if (bestName) {
      bestAlgorithm = bestName;
      accuracyRange = `${(bestAcc * 100).toFixed(1)}%`;
    }
  }

  const stats = [
    {
      label: "Selected Classifier",
      value: bestAlgorithm,
      icon: "🧠",
      color: "from-violet-600 to-indigo-600 shadow-[0_4px_15px_rgba(124,58,237,0.3)]",
      details:
        "The classification model optimized and deployed by the automated model selection pipeline based on best F1-Score.",
    },
    {
      label: "Diagnostic Accuracy",
      value: accuracyRange,
      icon: "🎯",
      color: "from-pink-500 to-rose-600 shadow-[0_4px_15px_rgba(236,72,153,0.3)]",
      details:
        "Accuracy percentage achieved on the out-of-sample test split, verified using stratified cross-validation.",
    },
    {
      label: "Input Dimensions",
      value: "8 Clinical Features",
      icon: "🧬",
      color: "from-emerald-500 to-teal-600 shadow-[0_4px_15px_rgba(16,185,129,0.3)]",
      details:
        "Diagnostic parameters used: glucose levels, blood pressure, insulin, skin thickness, BMI, pedigree factor, pregnancies, and age.",
    },
    {
      label: "Training Population",
      value: "768 Cases (PIMA)",
      icon: "🏥",
      color: "from-amber-500 to-orange-600 shadow-[0_4px_15px_rgba(245,158,11,0.3)]",
      details:
        "Evaluated on female patients of Pima Native American heritage, heavily utilized in medical classification research.",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`relative rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border ${
            darkMode
              ? "bg-gray-900/40 backdrop-blur-xl border-gray-800/80 hover:border-gray-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.15)]"
              : "bg-white/70 backdrop-blur-xl border-gray-200/80 hover:border-purple-200 shadow-[0_8px_30px_rgba(0,0,0,0.02)]"
          }`}
        >
          <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

          <div className="flex justify-between items-center mb-5">
            <div
              className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white text-xl`}
            >
              {stat.icon}
            </div>

            <div className="relative group">
              <button
                type="button"
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all ${
                  darkMode
                    ? "bg-gray-800 text-gray-400 hover:text-white"
                    : "bg-gray-100 text-gray-500 hover:text-gray-900"
                }`}
              >
                ⓘ
              </button>
              <div className="absolute right-0 top-full mt-2 w-64 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 z-50 pointer-events-none">
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-2xl border ${
                    darkMode
                      ? "bg-gray-950 border-gray-800 text-gray-300"
                      : "bg-white border-gray-200 text-gray-650"
                  }`}
                >
                  {stat.details}
                </div>
              </div>
            </div>
          </div>

          <p
            className={`text-[10px] font-bold uppercase tracking-widest mb-1.5 ${
              darkMode ? "text-gray-400" : "text-gray-500"
            }`}
          >
            {stat.label}
          </p>
          <p
            className={`text-xl font-extrabold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export default StatsDashboard;
