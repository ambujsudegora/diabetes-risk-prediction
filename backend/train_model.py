import pandas as pd
import numpy as np
import json
import joblib
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.impute import KNNImputer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from sklearn.inspection import permutation_importance

def train_and_evaluate():
    print("[INFO] Loading dataset...")
    data = pd.read_csv("diabetes.csv", sep="\t")
    
    cols_to_impute = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
    data_clean = data.copy()
    data_clean[cols_to_impute] = data_clean[cols_to_impute].replace(0, np.nan)
    
    X = data_clean.drop("Outcome", axis=1)
    y = data_clean["Outcome"]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print("[INFO] Imputing missing values using KNNImputer...")
    imputer = KNNImputer(n_neighbors=5)
    X_train_imputed = pd.DataFrame(imputer.fit_transform(X_train), columns=X_train.columns, index=X_train.index)
    X_test_imputed = pd.DataFrame(imputer.transform(X_test), columns=X_test.columns, index=X_test.index)
    
    print("[INFO] Scaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train_imputed)
    X_test_scaled = scaler.transform(X_test_imputed)
    
    print("[INFO] Applying SMOTE...")
    smote = SMOTE(random_state=42)
    X_train_resampled, y_train_resampled = smote.fit_resample(X_train_scaled, y_train)
    
    print(f"   - Original size: {len(X_train_scaled)} (Healthy: {sum(y_train == 0)}, Diabetic: {sum(y_train == 1)})")
    print(f"   - Resampled size: {len(X_train_resampled)} (Healthy: {sum(y_train_resampled == 0)}, Diabetic: {sum(y_train_resampled == 1)})")
    
    print("[INFO] Training baseline models...")
    baseline_models = {
        "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),
        "Support Vector Machine": SVC(probability=True, random_state=42),
        "Random Forest": RandomForestClassifier(random_state=42),
        "XGBoost": XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42)
    }
    
    baseline_metrics = {}
    for name, clf in baseline_models.items():
        clf.fit(X_train_resampled, y_train_resampled)
        y_pred = clf.predict(X_test_scaled)
        y_prob = clf.predict_proba(X_test_scaled)[:, 1]
        
        baseline_metrics[name] = {
            "Accuracy": round(accuracy_score(y_test, y_pred), 4),
            "Precision": round(precision_score(y_test, y_pred), 4),
            "Recall": round(recall_score(y_test, y_pred), 4),
            "F1-Score": round(f1_score(y_test, y_pred), 4),
            "ROC-AUC": round(roc_auc_score(y_test, y_prob), 4)
        }
        print(f"   - {name}: F1-Score = {baseline_metrics[name]['F1-Score']:.4f}, Accuracy = {baseline_metrics[name]['Accuracy']:.4f}")
        
    print("[INFO] Fine-tuning Random Forest and XGBoost...")
    
    rf_params = {
        'n_estimators': [100, 200],
        'max_depth': [5, 10, None],
        'min_samples_split': [2, 5]
    }
    rf_grid = GridSearchCV(RandomForestClassifier(random_state=42), rf_params, cv=5, scoring='f1', n_jobs=-1)
    rf_grid.fit(X_train_resampled, y_train_resampled)
    best_rf = rf_grid.best_estimator_
    
    xgb_params = {
        'n_estimators': [50, 100, 150],
        'max_depth': [3, 5],
        'learning_rate': [0.05, 0.1, 0.2]
    }
    xgb_grid = GridSearchCV(XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42), xgb_params, cv=5, scoring='f1', n_jobs=-1)
    xgb_grid.fit(X_train_resampled, y_train_resampled)
    best_xgb = xgb_grid.best_estimator_
    
    tuned_models = {
        "Random Forest (Tuned)": best_rf,
        "XGBoost (Tuned)": best_xgb
    }
    
    for name, clf in tuned_models.items():
        y_pred = clf.predict(X_test_scaled)
        y_prob = clf.predict_proba(X_test_scaled)[:, 1]
        baseline_metrics[name] = {
            "Accuracy": round(accuracy_score(y_test, y_pred), 4),
            "Precision": round(precision_score(y_test, y_pred), 4),
            "Recall": round(recall_score(y_test, y_pred), 4),
            "F1-Score": round(f1_score(y_test, y_pred), 4),
            "ROC-AUC": round(roc_auc_score(y_test, y_prob), 4)
        }
        print(f"   - {name}: F1-Score = {baseline_metrics[name]['F1-Score']:.4f}, Accuracy = {baseline_metrics[name]['Accuracy']:.4f}")

    best_model_name = None
    best_f1 = -1
    all_trained_models = {
        "Logistic Regression": baseline_models["Logistic Regression"],
        "Support Vector Machine": baseline_models["Support Vector Machine"],
        "Random Forest": best_rf,
        "XGBoost": best_xgb
    }
    
    for name in all_trained_models.keys():
        score = baseline_metrics[name if name in ["Logistic Regression", "Support Vector Machine"] else f"{name} (Tuned)"]["F1-Score"]
        if score > best_f1:
            best_f1 = score
            best_model_name = name
            
    best_model = all_trained_models[best_model_name]
    print(f"[SUCCESS] Best Selected Model: {best_model_name}")
    
    print("[INFO] Calculating permutation feature importances...")
    perm_importance = permutation_importance(best_model, X_test_scaled, y_test, n_repeats=10, random_state=42)
    importance_scores = perm_importance.importances_mean
    
    feature_mapping = {
        "Pregnancies": "pregnancies",
        "Glucose": "glucose",
        "BloodPressure": "bloodPressure",
        "SkinThickness": "skinThickness",
        "Insulin": "insulin",
        "BMI": "bmi",
        "DiabetesPedigreeFunction": "pedigree",
        "Age": "age"
    }
    
    importance_dict = {
        feature_mapping[col]: float(score) for col, score in zip(X.columns, importance_scores)
    }
    
    print("[INFO] Calculating cohort medians...")
    cohort_stats = {}
    for outcome in [0, 1]:
        outcome_mask = (y_train == outcome)
        cohort_data = X_train_imputed[outcome_mask]
        cohort_stats[str(outcome)] = {
            "pregnancies": float(cohort_data["Pregnancies"].median()),
            "glucose": float(cohort_data["Glucose"].median()),
            "bloodPressure": float(cohort_data["BloodPressure"].median()),
            "skinThickness": float(cohort_data["SkinThickness"].median()),
            "insulin": float(cohort_data["Insulin"].median()),
            "bmi": float(cohort_data["BMI"].median()),
            "pedigree": float(cohort_data["DiabetesPedigreeFunction"].median()),
            "age": float(cohort_data["Age"].median()),
        }
        
    joblib.dump(best_model, "diabetes_model.pkl")
    joblib.dump(scaler, "scaler.pkl")
    joblib.dump(imputer, "imputer.pkl")
    
    with open("model_metrics.json", "w") as f:
        json.dump(baseline_metrics, f, indent=4)
        
    with open("feature_importances.json", "w") as f:
        json.dump(importance_dict, f, indent=4)
        
    with open("cohort_stats.json", "w") as f:
        json.dump(cohort_stats, f, indent=4)
        
    print("[SUCCESS] Model, Pipeline, and Metrics saved successfully!")

if __name__ == "__main__":
    train_and_evaluate()
