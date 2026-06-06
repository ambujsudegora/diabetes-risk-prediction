import React from "react";

function Insights({ darkMode }) {
  const insights = [
    {
      title: "What is the PIMA Dataset?",
      content:
        "The PIMA Indian Diabetes Dataset is a public health dataset originating from the National Institute of Diabetes and Digestive and Kidney Diseases. It consists of physical diagnostic features from female patients of Pima Native American heritage, a population with a statistically high prevalence of Type-2 diabetes, and is widely utilized in clinical machine learning research.",
      icon: "🏥",
      gradient: "from-blue-500 to-indigo-600",
    },
    {
      title: "How Does the Predictive AI Work?",
      content:
        "Our backend pipeline trains four classifiers (Logistic Regression, Support Vector Classifier, Random Forest, and XGBoost). During training, it cleans the data by imputing missing values (0s) via KNN Imputation and selects the best-performing model based on F1-Score (handling class imbalance). Predictions are served with a probability-based risk score.",
      icon: "🧠",
      gradient: "from-purple-500 to-pink-600",
    },
    {
      title: "Key Physiological Risk Factors",
      content:
        "Glucose concentration is the strongest predictor of diabetes risk. This is followed closely by Body Mass Index (BMI) (representing weight-related insulin resistance) and Age. The Diabetes Pedigree Function measures hereditary genetic risk based on family history.",
      icon: "🔬",
      gradient: "from-red-500 to-orange-600",
    },
    {
      title: "Prevention & Risk Reduction",
      content:
        "Type-2 diabetes risk can be dramatically reduced (up to 58%) through lifestyle adjustments: engaging in at least 150 minutes of moderate physical exercise weekly, maintaining a diet rich in dietary fibers/whole grains, keeping a healthy weight, and scheduling regular HbA1c screenings.",
      icon: "🥦",
      gradient: "from-green-500 to-emerald-600",
    },
  ];

  const features = [
    { name: "Glucose", normal: "70 - 100 mg/dL (fasting)", details: "Blood sugar concentration. Levels above 126 mg/dL on multiple tests indicate diabetes." },
    { name: "Blood Pressure", normal: "90 - 120 mmHg (systolic)", details: "Diastolic arterial pressure. Hypertension increases cardiovascular risk in diabetic patients." },
    { name: "BMI", normal: "18.5 - 24.9 kg/m²", details: "Body Mass Index. Obese class (BMI ≥ 30) correlates with elevated risk of insulin resistance." },
    { name: "Insulin", normal: "2.6 - 24.9 μU/mL (fasting)", details: "Serum insulin levels. High insulin can indicate early-stage insulin resistance." },
    { name: "Skin Thickness", normal: "10 - 30 mm", details: "Triceps skin fold thickness, used as an indicator of body fat distribution." },
    { name: "Pregnancies", normal: "Variable", details: "Number of times pregnant. Gestational diabetes history increases lifetime risk." },
    { name: "Pedigree Factor", normal: "0.1 - 2.5", details: "A genetic function that scores diabetes hereditary risk based on relative family history." },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight, i) => (
          <div
            key={i}
            className={`p-6 rounded-3xl border transition-all duration-300 ${
              darkMode
                ? "bg-gray-800/40 border-gray-700/40"
                : "bg-white border-gray-200"
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${insight.gradient} flex items-center justify-center text-white text-2xl flex-shrink-0 shadow-lg`}
              >
                {insight.icon}
              </div>
              <div>
                <h3
                  className={`font-bold text-lg mb-2 ${
                    darkMode ? "text-white" : "text-gray-900"
                  }`}
                >
                  {insight.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${
                    darkMode ? "text-gray-400" : "text-gray-650"
                  }`}
                >
                  {insight.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className={`rounded-3xl p-8 ${
          darkMode
            ? "bg-gray-800/40 backdrop-blur-xl border border-gray-700/40"
            : "bg-white/80 backdrop-blur-xl border border-gray-200"
        } shadow-2xl`}
      >
        <h2
          className={`text-2xl font-bold mb-6 flex items-center gap-2.5 ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          <span>📋</span> Clinical Metrics Reference Guide
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b ${
                  darkMode ? "border-gray-700 text-gray-400" : "border-gray-200 text-gray-500"
                } text-xs font-semibold uppercase tracking-wider`}
              >
                <th className="py-3 px-4">Metric</th>
                <th className="py-3 px-4">Healthy Target Range</th>
                <th className="py-3 px-4">Clinical Relevance</th>
              </tr>
            </thead>
            <tbody
              className={`text-sm divide-y ${
                darkMode ? "divide-gray-800 text-gray-300" : "divide-gray-150 text-gray-700"
              }`}
            >
              {features.map((feat, idx) => (
                <tr key={idx} className="hover:bg-gray-500/5 transition-colors">
                  <td className="py-4 px-4 font-bold">{feat.name}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${
                        darkMode ? "bg-gray-900 text-purple-400" : "bg-purple-50 text-purple-600"
                      }`}
                    >
                      {feat.normal}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-xs leading-relaxed">{feat.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Insights;
