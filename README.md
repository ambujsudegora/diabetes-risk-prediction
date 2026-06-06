# End-to-End Advanced Diabetes Risk Prediction & Diagnostic System

An enterprise-grade, full-stack Machine Learning application designed to predict diabetes risk using clinical patient inputs. The system combines a robust machine learning training pipeline (XGBoost, Random Forest, KNN Imputation, GridSearchCV) with a high-performance FastAPI backend, a responsive React/Vite dashboard, multi-container Docker deployment, and automated CI/CD workflows.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client [Vite + React Frontend]
        UI[Interactive UI Dashboard]
        V_Calc[BMI Calculator]
        H_Log[Assessment History Log]
        Charts[SVG Metrics & Importance Charts]
    end

    subgraph Server [FastAPI Backend]
        API[FastAPI Router]
        Pydantic[Pydantic Input Validation]
        Pipeline[Inference Pipeline]
        Logger[Python Logging]
    end

    subgraph ML_Pipeline [ML Pipeline & Training]
        CSV[(diabetes.csv)]
        Imputer[KNNImputer]
        Scaler[StandardScaler]
        Grid[GridSearchCV Tuning]
        Models[XGBoost / Random Forest]
        Exporter[Metadata JSON & joblib exporter]
    end

    UI -->|POST /predict | API
    UI -->|GET /metrics | API
    API -->|Validation| Pydantic
    Pydantic -->|Inputs| Pipeline
    Pipeline -->|KNN Impute | Imputer
    Pipeline -->|Scale Features| Scaler
    Pipeline -->|Predict Probabilities| Models
    Models -->|Risk Score| API
    API -->|Response JSON| UI
    
    CSV --> Train[train_model.py]
    Train --> Imputer
    Train --> Scaler
    Train --> Grid
    Grid --> Models
    Models --> Exporter
    Exporter -->|Pickle Binaries| Pipeline
```

---

## 🌟 Key Features

### 1. Advanced ML Pipeline
* **KNN Imputation**: Replaces invalid zero values in metabolic columns (Glucose, BP, Skin Thickness, Insulin, BMI) with localized estimates computed via `KNNImputer`, preventing bias.
* **Model Comparisons**: Trains and evaluates **Logistic Regression**, **Support Vector Machines (SVM)**, **Random Forest**, and **XGBoost**.
* **Hyperparameter Tuning**: Performs `GridSearchCV` on the ensemble candidates (Random Forest and XGBoost) to optimize the validation F1-Score.
* **Auto-Selection**: Dynamically deploys the model achieving the highest F1-Score on the test split.

### 2. High-Performance API Backend (FastAPI)
* **Pydantic Schemas**: Strict validation of incoming patient diagnostic figures (boundaries, type enforcement) resulting in instant client feedback.
* **Custom Explainable AI (XAI)**: Generates a deviation analysis by comparing the patient's inputs against the healthy and diabetic medians computed from the train set, identifying exactly where they stand.
* **Interactive Documentation**: Auto-generated interactive Swagger UI dashboard exposed at `/docs`.

### 3. Modular React Frontend Dashboard
* **Risk Analyzer**: Beautiful custom-designed form UI featuring validation errors, a smooth circular progress SVG ring, and personalized medical recommendations.
* **Model Dashboard**: Visualizes model F1-Score comparisons and permutation feature importances using responsive, custom SVG bar charts.
* **Health Utilities**: Built-in interactive BMI calculator that synchronizes with the main assessment form.
* **Assessment History**: Tracks user diagnostics and maps trends (Old vs. New) across past records.

### 4. DevOps & MLOps Infrastructure
* **Docker Orchestration**: Containerized services orchestrated via `docker-compose.yml`.
* **Test Suite**: Comprehensive API and pipeline tests written in `pytest`.
* **CI/CD Pipeline**: GitHub Actions workflow running tests and verifying model training on every commit.

---

## 🚀 Getting Started

### 📋 Prerequisites
* Python 3.11+
* Node.js 18+
* Docker & Docker Compose (optional for containerized setup)

### Option A: Local Installation & Development

#### 1. Setup Backend
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run model training to generate binaries and metadata
python train_model.py

# Start the FastAPI server
python app.py
```
* The API will start at: `http://127.0.0.1:5000`
* Access documentation at: `http://127.0.0.1:5000/docs`

#### 2. Setup Frontend
```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
* Access the app in your browser at: `http://localhost:5173`

---

### Option B: Docker Compose (One-Command Deployment)

Run both the frontend and backend inside production-ready containers:
```bash
# From the project root
docker-compose up --build
```
* **Frontend UI**: `http://localhost:80`
* **FastAPI Backend / Docs**: `http://localhost:5000/docs`

---

## 🧪 Testing

The backend includes a suite of unit and API tests checking schemas, prediction logic, and metrics.
```bash
# From the project root with virtual environment activated
pytest backend/test_app.py
```

---

## 📈 ML Experiments & Evaluation Summary

During training execution, the model comparison log generated is:
* **Logistic Regression**: F1-Score = 53.5%, Accuracy = 69.5%
* **Support Vector Machine**: F1-Score = 58.6%, Accuracy = 73.4%
* **Random Forest (Tuned)**: F1-Score = 64.1%, Accuracy = 76.0%  🥇 *Deployed*
* **XGBoost (Tuned)**: F1-Score = 62.9%, Accuracy = 74.7%

Permutation importance reveals **Glucose Level**, **BMI**, and **Age** as the most significant clinical variables utilized by the Random Forest classifier to establish diabetes risk probability.
