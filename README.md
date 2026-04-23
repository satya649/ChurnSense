# ChurnSense — Customer Churn Prediction System

ChurnSense is an end-to-end machine learning system that analyzes customer support messages to detect early warning signs of churn. It uses NLP-based sentiment analysis and an XGBoost classifier to assign a churn risk score (0–100) per customer, helping customer success teams act before it's too late.

---

## Problem Statement

SaaS companies lose customers without seeing it coming. Customers express dissatisfaction through support tickets and emails long before they churn — but no team can manually read hundreds of messages daily. ChurnSense automates this process and surfaces high-risk customers instantly.

---

## Solution

```
Customer Messages (CSV)
        ↓
VADER Sentiment Analysis
        ↓
Feature Extraction (warning phrases, message length, tone)
        ↓
XGBoost Churn Prediction Model
        ↓
Risk Score (0–100) per customer
        ↓
Interactive Dashboard (React + FastAPI)
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI, Python |
| ML Model | XGBoost, Scikit-learn |
| NLP | VADER Sentiment Analysis, NLTK |
| Frontend | React, Tailwind CSS, Vite |
| Data | Pandas, NumPy |
| Others | Pydantic, Joblib, python-multipart |

---

## Project Structure

```
ChurnSense/
├── backend/
│   ├── main.py              # FastAPI routes
│   ├── analyzer.py          # VADER sentiment + feature extraction
│   ├── model.py             # XGBoost train + predict
│   ├── models.py            # Pydantic schemas
│   ├── utils.py             # CSV parsing + helpers
│   ├── data/
│   │   ├── raw/             # Kaggle Telco dataset
│   │   ├── processed/       # Processed features
│   │   └── sample_messages.csv
│   ├── models/
│   │   └── xgboost_churn.pkl
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- pip

---

## Setup & Run

### 1. Clone the repository
```bash
git clone https://github.com/satya649/ChurnSense.git
cd ChurnSense
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

### 3. Train the Model
```bash
python model.py
```

### 4. Run the Backend
```bash
uvicorn main:app --reload
```
Backend runs at → `http://localhost:8000`
API docs at → `http://localhost:8000/docs`

### 5. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs at → `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Health check |
| GET | `/health` | Status check |
| POST | `/train` | Train XGBoost model |
| POST | `/predict` | Single customer prediction |
| POST | `/predict/bulk` | Bulk prediction |
| POST | `/predict/csv` | Upload CSV file |
| POST | `/export/csv` | Download results as CSV |

---

## Sample Input

```csv
customer_id,customer_name,message
C001,Priya Sharma,"I've been waiting 3 weeks. Considering switching to a competitor."
C002,Carlos Mendez,"Works great! Quick question about the export feature."
C003,Aisha Okonkwo,"Third time raising this issue. Cancelling my plan by end of week."
```

## Sample Output

```json
{
  "customer_name": "Priya Sharma",
  "risk_score": 85,
  "risk_level": "High",
  "sentiment_label": "Negative",
  "warning_phrases": ["switching", "competitor"],
  "action": "Call immediately — offer retention discount"
}
```

---

## Dataset

Training data from [Kaggle Telco Customer Churn Dataset](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)
- 7,043 customer records
- Pre-labeled (Churn: Yes/No)
- Used for XGBoost model training

---

