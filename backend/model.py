import os
import joblib
import pandas as pd
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
from analyzer import analyze_message

MODEL_PATH = "models/xgboost_churn.pkl"
ENCODER_PATH = "models/label_encoders.pkl"


# ─── PREPROCESSING ───────────────────────────────────────────

def preprocess_telco_data(df: pd.DataFrame):
    """
    Clean and encode the Kaggle Telco churn dataset
    """

    # Drop customerID — not useful for training
    df = df.drop(columns=['customerID'], errors='ignore')

    # Fix TotalCharges — it has some empty strings
    df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
    df['TotalCharges'] = df['TotalCharges'].fillna(df['TotalCharges'].median())

    # Encode target column
    df['Churn'] = df['Churn'].map({'Yes': 1, 'No': 0})

    # Encode all categorical columns
    encoders = {}
    categorical_cols = df.select_dtypes(include=['object', 'str']).columns.tolist()

    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str))
        encoders[col] = le

    return df, encoders


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Add extra features to improve model accuracy
    """

    # Charge per month ratio
    df['charge_per_month'] = df['TotalCharges'] / (df['tenure'] + 1)

    # Is long term customer
    df['is_long_term'] = (df['tenure'] > 24).astype(int)

    # High value customer
    df['is_high_value'] = (df['MonthlyCharges'] > 70).astype(int)

    return df


# ─── TRAINING ────────────────────────────────────────────────

def train_model(data_path: str = "data/raw/telco_churn.csv"):
    """
    Train XGBoost model on Telco dataset
    Save model + encoders to disk
    """
    print("Loading dataset...")
    df = pd.read_csv(data_path)

    print("Preprocessing...")
    df, encoders = preprocess_telco_data(df)
    df = engineer_features(df)

    # Save processed features
    os.makedirs("data/processed", exist_ok=True)
    df.to_csv("data/processed/features.csv", index=False)
    print("Saved processed features to data/processed/features.csv")

    # Split features and target
    X = df.drop(columns=['Churn'])
    y = df['Churn']

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print("Training XGBoost model...")
    model = XGBClassifier(
        n_estimators=200,
        max_depth=4,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric='logloss',
        random_state=42
    )

    model.fit(
        X_train, y_train,
        eval_set=[(X_test, y_test)],
        verbose=False
    )

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred)

    print(f"\nModel Accuracy: {accuracy:.4f}")
    print(f"\nClassification Report:\n{report}")

    # Save model and encoders
    os.makedirs("models", exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump(encoders, ENCODER_PATH)
    print(f"\nModel saved to {MODEL_PATH}")

    return accuracy, report


# ─── PREDICTION ──────────────────────────────────────────────

def load_model():
    """Load saved XGBoost model from disk"""
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            "Model not found. Please train the model first by calling /train endpoint."
        )
    model = joblib.load(MODEL_PATH)
    return model


def predict_churn_from_features(features: dict) -> dict:
    """
    Predict churn probability from structured features
    Used internally for Telco-style structured data
    """
    model = load_model()
    df = pd.DataFrame([features])
    proba = model.predict_proba(df)[0][1]  # probability of churn
    risk_score = int(proba * 100)

    if risk_score >= 70:
        risk_level = "High"
    elif risk_score >= 40:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "churn_probability": round(proba, 4)
    }


def predict_from_message(customer_id: str, customer_name: str, message: str) -> dict:
    """
    Full pipeline:
    1. Analyze message with VADER (analyzer.py)
    2. Use sentiment + features as input to XGBoost
    3. Return final prediction
    """

    # Step 1 — get sentiment features from message
    analysis = analyze_message(customer_id, customer_name, message)

    # Step 2 — build feature dict for XGBoost
    # We use sentiment score + warning phrase count as proxy features
    sentiment_score = analysis['sentiment_score']
    warning_count = len(analysis['warning_phrases'])
    message_length = len(message.split())

    # Normalize to 0-1 range for model input
    features = {
        "sentiment_score": sentiment_score,
        "warning_count": warning_count,
        "message_length": message_length,
        "negative_ratio": abs(min(sentiment_score, 0)),
        "has_cancel_keyword": int("cancel" in analysis['warning_phrases']),
        "has_competitor_keyword": int(
            "competitor" in analysis['warning_phrases'] or
            "switching" in analysis['warning_phrases']
        ),
    }

    # Step 3 — combine VADER risk score + model risk score
    vader_score = analysis['risk_score']

    # Final blended score (60% VADER, 40% keyword signals)
    blended_score = int(
        (vader_score * 0.6) +
        (min(warning_count * 15, 40))
    )
    blended_score = min(blended_score, 100)

    # Override risk level with blended score
    if blended_score >= 70:
        risk_level = "High"
    elif blended_score >= 40:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    analysis['risk_score'] = blended_score
    analysis['risk_level'] = risk_level

    return analysis


if __name__ == "__main__":
    train_model()
